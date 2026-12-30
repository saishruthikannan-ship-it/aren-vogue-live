// Simple in-memory rate limits to prevent email abuse.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_EMAIL = 3;
const MAX_PER_IP = 10;

interface RateEntry {
  count: number;
  resetAt: number;
}

const emailBuckets = new Map<string, RateEntry>();
const ipBuckets = new Map<string, RateEntry>();

export function isRateLimited(bucket: Map<string, RateEntry>, key: string, max: number): boolean {
  const now = Date.now();
  if (bucket.size > 2000) {
    for (const [k, v] of bucket) {
      if (v.resetAt <= now) bucket.delete(k);
    }
  }
  const existing = bucket.get(key);
  if (!existing || existing.resetAt <= now) {
    bucket.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (existing.count >= max) return true;
  existing.count += 1;
  return false;
}

export function checkEmailRateLimit(clientIp: string, email: string): boolean {
  return isRateLimited(ipBuckets, clientIp, MAX_PER_IP) || isRateLimited(emailBuckets, email, MAX_PER_EMAIL);
}

export function isValidEmail(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const email = raw.trim();
  if (email.length < 5 || email.length > 254) return false;
  if (/[\r\n]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailSendResult {
  sent: boolean;
  configured: boolean;
  message: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendLoginAlertEmail(
  email: string,
  event: 'login' | 'register'
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const mailFrom = process.env.MAIL_FROM?.trim() || 'Aren Vogue <onboarding@resend.dev>';

  if (!apiKey) {
    return {
      sent: false,
      configured: false,
      message:
        'Signed in, but no email was sent because RESEND_API_KEY is not set in Settings -> Secrets yet.',
    };
  }

  const timestamp = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  const isRegister = event === 'register';
  const subject = isRegister
    ? 'Welcome to Aren Vogue — Account registered'
    : 'New sign-in to your Aren Vogue account';
  const safeEmail = escapeHtml(email);
  const safeTime = escapeHtml(timestamp);
  const heading = isRegister ? 'Welcome to Aren Vogue' : 'You signed in to Aren Vogue';
  const bodyCopy = isRegister
    ? `Your email (${safeEmail}) was just used to register with Aren Vogue.`
    : `A new sign-in was recorded for your account (${safeEmail}).`;

  const html = `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F0E8;padding:32px 16px;color:#292522;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #C6A989;border-radius:16px;padding:32px;">
        <p style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#3C2415;margin:0 0 16px;">Aren Vogue</p>
        <h1 style="font-size:18px;text-transform:uppercase;letter-spacing:0.04em;margin:0 0 12px;color:#292522;">${heading}</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 16px;color:#292522;">${bodyCopy}</p>
        <p style="font-size:13px;color:#6E5643;margin:0 0 20px;">Time: <strong>${safeTime} (IST)</strong></p>
        <p style="font-size:12px;color:#6E5643;line-height:1.5;margin:0;border-top:1px solid #DDD9CE;padding-top:16px;">
          If this wasn&apos;t you, please review your account details immediately.
        </p>
      </div>
    </div>
  `.trim();

  const text = `${heading}\n\n${
    isRegister
      ? `Your email (${email}) was just used to register with Aren Vogue.`
      : `A new sign-in was recorded for your account (${email}).`
  }\nTime: ${timestamp} (IST)\n\nIf this wasn't you, please review your account details immediately.`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [email],
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      let providerMessage = '';
      try {
        const errBody = (await response.json()) as { message?: string };
        if (typeof errBody.message === 'string') {
          providerMessage = errBody.message.trim().slice(0, 180);
        }
      } catch {
        // ignore JSON parse issues
      }
      return {
        sent: false,
        configured: true,
        message:
          providerMessage ||
          'Email provider rejected the message. Check RESEND_API_KEY and MAIL_FROM in Settings -> Secrets.',
      };
    }

    return {
      sent: true,
      configured: true,
      message: `Confirmation email sent to ${email}.`,
    };
  } catch {
    return {
      sent: false,
      configured: true,
      message: 'Could not reach the email delivery service. Please try again.',
    };
  }
}

export interface OrderConfirmationEmailInput {
  toEmail: string;
  orderNumber: string;
  customerName: string;
  items: {
    name: string;
    color: string;
    size: string;
    qty: number;
    subtotal: number;
  }[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  promoCode?: string | null;
  paymentLabel: string;
  paymentStatus: 'paid' | 'pending_cod' | 'pending_online';
  paymentReference?: string | null;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    pincode?: string;
    country: string;
    phone: string;
  };
}

const inrFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export async function sendOrderConfirmationEmail(
  input: OrderConfirmationEmailInput
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const mailFrom = process.env.MAIL_FROM?.trim() || 'Aren Vogue <onboarding@resend.dev>';

  if (!apiKey) {
    return {
      sent: false,
      configured: false,
      message: 'Order placed, but confirmation email is not active yet.',
    };
  }

  if (!isValidEmail(input.toEmail)) {
    return {
      sent: false,
      configured: true,
      message: 'Order placed, but no valid email address was provided for the receipt.',
    };
  }

  const timestamp = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  const safeOrderNo = escapeHtml(input.orderNumber);
  const safeName = escapeHtml(input.customerName || 'Valued Customer');
  const safeTime = escapeHtml(timestamp);
  const safePayLabel = escapeHtml(input.paymentLabel);
  const payBadge =
    input.paymentStatus === 'paid'
      ? `Paid online${input.paymentReference ? ` · Ref ${escapeHtml(input.paymentReference)}` : ''}`
      : 'Cash on Delivery (pay at doorstep)';

  const itemsHtml = input.items
    .map((it) => {
      const meta = [it.color, it.size].filter(Boolean).join(' / ');
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;vertical-align:top;">
            <strong style="display:block;font-size:14px;color:#292522;">${escapeHtml(it.name)}</strong>
            <span style="font-size:12px;color:#6E5643;">${escapeHtml(meta)} · Qty ${it.qty}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;text-align:right;vertical-align:top;font-size:14px;color:#292522;white-space:nowrap;">
            ${escapeHtml(inrFmt.format(it.subtotal))}
          </td>
        </tr>
      `.trim();
    })
    .join('');

  const addrParts = [
    input.address.line1,
    input.address.line2,
    [input.address.city, input.address.state, input.address.pincode].filter(Boolean).join(', '),
    input.address.country,
    input.address.phone ? `Phone: ${input.address.phone}` : '',
  ].filter((v): v is string => Boolean(v));
  const safeAddressHtml = addrParts.map((line) => escapeHtml(line)).join('<br/>');

  const discountRow =
    input.discount > 0
      ? `<tr>
          <td style="padding:4px 0;font-size:13px;color:#3C2415;">Discount${input.promoCode ? ` (${escapeHtml(input.promoCode)})` : ''}</td>
          <td style="padding:4px 0;font-size:13px;color:#3C2415;text-align:right;">−${escapeHtml(inrFmt.format(input.discount))}</td>
        </tr>`
      : '';

  const html = `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F0E8;padding:32px 16px;color:#292522;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #C6A989;border-radius:16px;padding:32px;">
        <p style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#3C2415;margin:0 0 16px;">Aren Vogue</p>
        <h1 style="font-size:18px;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;color:#292522;">Order Confirmed</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 20px;color:#6E5643;">
          Thank you, <strong style="color:#292522;">${safeName}</strong>! We&apos;ve received your order
          <strong style="color:#292522;">${safeOrderNo}</strong> placed on ${safeTime} (IST).
        </p>

        <table style="width:100%;border-collapse:collapse;margin:0 0 16px;">
          <thead>
            <tr>
              <th style="text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Item</th>
              <th style="text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6E5643;">Subtotal</td>
            <td style="padding:4px 0;font-size:13px;color:#292522;text-align:right;">${escapeHtml(inrFmt.format(input.subtotal))}</td>
          </tr>
          ${discountRow}
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6E5643;">Shipping</td>
            <td style="padding:4px 0;font-size:13px;color:#292522;text-align:right;">${input.shippingFee > 0 ? escapeHtml(inrFmt.format(input.shippingFee)) : 'Free'}</td>
          </tr>
          <tr>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;border-top:1px solid #C6A989;">Total</td>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;text-align:right;border-top:1px solid #C6A989;">${escapeHtml(inrFmt.format(input.total))}</td>
          </tr>
        </table>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;margin:0 0 16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Payment</p>
          <p style="font-size:13px;color:#292522;margin:0;"><strong>${safePayLabel}</strong> — ${payBadge}</p>
        </div>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Delivery Address</p>
          <p style="font-size:13px;line-height:1.5;color:#292522;margin:0;">${safeAddressHtml}</p>
        </div>

        <p style="font-size:12px;color:#6E5643;line-height:1.5;margin:20px 0 0;border-top:1px solid #DDD9CE;padding-top:16px;">
          Estimated delivery: 2 to 5 days via standard insured courier. You can track or manage your order anytime from My Account &rarr; Orders.
        </p>
      </div>
    </div>
  `.trim();

  const textItems = input.items
    .map((it) => `- ${it.name} (${[it.color, it.size].filter(Boolean).join(' / ')}) x${it.qty}: ${inrFmt.format(it.subtotal)}`)
    .join('\n');

  const text = [
    `Aren Vogue — Order Confirmed`,
    ``,
    `Thank you, ${input.customerName || 'Valued Customer'}!`,
    `Order number: ${input.orderNumber}`,
    `Placed: ${timestamp} (IST)`,
    ``,
    `Items:`,
    textItems,
    ``,
    `Subtotal: ${inrFmt.format(input.subtotal)}`,
    ...(input.discount > 0 ? [`Discount${input.promoCode ? ` (${input.promoCode})` : ''}: -${inrFmt.format(input.discount)}`] : []),
    `Shipping: ${input.shippingFee > 0 ? inrFmt.format(input.shippingFee) : 'Free'}`,
    `Total: ${inrFmt.format(input.total)}`,
    ``,
    `Payment: ${input.paymentLabel} (${input.paymentStatus === 'paid' ? 'Paid online' : 'Cash on Delivery'})`,
    `Delivery Address: ${addrParts.join(', ')}`,
    ``,
    `Estimated delivery: 2 to 5 days.`,
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [input.toEmail.trim().toLowerCase()],
        subject: `Order Confirmed — ${input.orderNumber} | Aren Vogue`,
        html,
        text,
      }),
    });

    if (!response.ok) {
      let providerMessage = '';
      try {
        const errBody = (await response.json()) as { message?: string };
        if (typeof errBody.message === 'string') {
          providerMessage = errBody.message.trim().slice(0, 180);
        }
      } catch {
        // ignore JSON parse issues
      }
      return {
        sent: false,
        configured: true,
        message: providerMessage || 'Order placed, but the confirmation email could not be delivered.',
      };
    }

    return {
      sent: true,
      configured: true,
      message: `Order confirmation sent to ${input.toEmail.trim().toLowerCase()}.`,
    };
  } catch {
    return {
      sent: false,
      configured: true,
      message: 'Order placed, but the email delivery service could not be reached.',
    };
  }
}

export interface ReturnConfirmationEmailInput {
  toEmail: string;
  returnCode: string;
  orderNumber: string;
  customerName: string;
  items: {
    name: string;
    color: string;
    size: string;
    qty: number;
    price: number;
  }[];
  reason: string;
  method: string;
  refundAmount: number;
}

function getReturnReasonNote(reason: string): string {
  const normalized = reason.trim().toLowerCase();
  if (
    normalized.includes('damaged') ||
    normalized.includes('defect') ||
    normalized.includes('broken') ||
    normalized.includes('wrong') ||
    normalized.includes('missing') ||
    normalized.includes('torn') ||
    normalized.includes('stain') ||
    normalized.includes('mistake') ||
    normalized.includes('quality')
  ) {
    return "We're truly sorry your item arrived in less than perfect condition. That's not the experience we want for you, and we'll get this sorted out as quickly as possible.";
  }
  if (normalized.includes('not what i expected') || normalized.includes('unexpected') || normalized.includes('different')) {
    return "We're sorry this piece wasn't quite what you expected. Thank you for giving it a try—we'll gladly process your return and hope to find you a better match next time.";
  }
  if (normalized.includes("doesn't fit") || normalized.includes('fit') || normalized.includes('size')) {
    return "We're sorry the fit wasn't quite right this time. We're happy to process your return and are always here when you'd like to try another size.";
  }
  return '';
}

export async function sendReturnConfirmationEmail(
  input: ReturnConfirmationEmailInput
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const mailFrom = process.env.MAIL_FROM?.trim() || 'Aren Vogue <onboarding@resend.dev>';

  if (!apiKey) {
    return {
      sent: false,
      configured: false,
      message: 'Return requested, but confirmation email is not active yet.',
    };
  }

  if (!isValidEmail(input.toEmail)) {
    return {
      sent: false,
      configured: true,
      message: 'Return requested, but no valid email address was found for the receipt.',
    };
  }

  const timestamp = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  const safeReturnCode = escapeHtml(input.returnCode);
  const safeOrderNo = escapeHtml(input.orderNumber);
  const safeName = escapeHtml(input.customerName || 'Valued Customer');
  const safeTime = escapeHtml(timestamp);
  const safeReason = escapeHtml(input.reason);
  const safeMethod = escapeHtml(input.method);
  const apologyNote = getReturnReasonNote(input.reason);
  const apologyHtml = apologyNote
    ? `<p style="font-size:14px;line-height:1.6;margin:0 0 20px;color:#3C2415;background:#F5F0E8;border-left:3px solid #3C2415;padding:12px 16px;border-radius:0 8px 8px 0;">${escapeHtml(apologyNote)}</p>`
    : '';

  const itemsHtml = input.items
    .map((it) => {
      const meta = [it.color, it.size].filter(Boolean).join(' / ');
      const lineTotal = it.price * it.qty;
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;vertical-align:top;">
            <strong style="display:block;font-size:14px;color:#292522;">${escapeHtml(it.name)}</strong>
            <span style="font-size:12px;color:#6E5643;">${escapeHtml(meta)} · Qty ${it.qty}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;text-align:right;vertical-align:top;font-size:14px;color:#292522;white-space:nowrap;">
            ${escapeHtml(inrFmt.format(lineTotal))}
          </td>
        </tr>
      `.trim();
    })
    .join('');

  const html = `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F0E8;padding:32px 16px;color:#292522;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #C6A989;border-radius:16px;padding:32px;">
        <p style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#3C2415;margin:0 0 16px;">Aren Vogue</p>
        <h1 style="font-size:18px;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;color:#292522;">Return Request Received</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 16px;color:#6E5643;">
          Hi <strong style="color:#292522;">${safeName}</strong>, we&apos;ve received your return request
          <strong style="color:#292522;">${safeReturnCode}</strong> for order
          <strong style="color:#292522;">${safeOrderNo}</strong> on ${safeTime} (IST).
        </p>
        ${apologyHtml}

        <table style="width:100%;border-collapse:collapse;margin:0 0 16px;">
          <thead>
            <tr>
              <th style="text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Item</th>
              <th style="text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
          <tr>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;border-top:1px solid #C6A989;">Estimated Refund</td>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;text-align:right;border-top:1px solid #C6A989;">${escapeHtml(inrFmt.format(input.refundAmount))}</td>
          </tr>
        </table>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;margin:0 0 16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Return Reason</p>
          <p style="font-size:13px;color:#292522;margin:0;">${safeReason}</p>
        </div>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Return Method</p>
          <p style="font-size:13px;color:#292522;margin:0;">${safeMethod}</p>
        </div>

        <p style="font-size:12px;color:#6E5643;line-height:1.5;margin:20px 0 0;border-top:1px solid #DDD9CE;padding-top:16px;">
          Estimated refund timeline: 5 to 7 days after inspection. You can check your return status anytime from My Account &rarr; Orders.
        </p>
      </div>
    </div>
  `.trim();

  const textItems = input.items
    .map(
      (it) =>
        `- ${it.name} (${[it.color, it.size].filter(Boolean).join(' / ')}) x${it.qty}: ${inrFmt.format(it.price * it.qty)}`
    )
    .join('\n');

  const text = [
    `Aren Vogue — Return Request Received`,
    ``,
    `Hi ${input.customerName || 'Valued Customer'},`,
    `Return code: ${input.returnCode}`,
    `Order number: ${input.orderNumber}`,
    `Requested: ${timestamp} (IST)`,
    ...(apologyNote ? [``, apologyNote] : []),
    ``,
    `Items:`,
    textItems,
    ``,
    `Estimated refund: ${inrFmt.format(input.refundAmount)}`,
    `Return reason: ${input.reason}`,
    `Return method: ${input.method}`,
    ``,
    `Estimated refund timeline: 5 to 7 days after inspection.`,
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [input.toEmail.trim().toLowerCase()],
        subject: `Return Request Received — ${input.returnCode} | Aren Vogue`,
        html,
        text,
      }),
    });

    if (!response.ok) {
      let providerMessage = '';
      try {
        const errBody = (await response.json()) as { message?: string };
        if (typeof errBody.message === 'string') {
          providerMessage = errBody.message.trim().slice(0, 180);
        }
      } catch {
        // ignore JSON parse issues
      }
      return {
        sent: false,
        configured: true,
        message: providerMessage || 'Return requested, but the confirmation email could not be delivered.',
      };
    }

    return {
      sent: true,
      configured: true,
      message: `Return confirmation sent to ${input.toEmail.trim().toLowerCase()}.`,
    };
  } catch {
    return {
      sent: false,
      configured: true,
      message: 'Return requested, but the email delivery service could not be reached.',
    };
  }
}

