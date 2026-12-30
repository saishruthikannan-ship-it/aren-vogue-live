import { STORE_CONFIG, formatMoney } from '../data/catalog';

const INFO_PAGES: Record<string, { title: string; lead: string; sections: { heading: string; body: string }[] }> = {
  shipping: {
    title: 'Shipping and delivery',
    lead: `Complimentary standard courier delivery on all orders above ${formatMoney(STORE_CONFIG.freeShippingAbove)}.`,
    sections: [
      {
        heading: 'Dispatch & transit times',
        body: 'In-stock blazers and three-piece suits are steamed, garment-bagged, and dispatched within 24 hours. Standard delivery takes 2 to 5 business days across India.',
      },
      {
        heading: 'Order tracking',
        body: 'Every shipment includes live tracking updates accessible from your account order history or the demo tracker (#/order/ORD-10462).',
      },
    ],
  },
  'size-guide': {
    title: 'Size guide',
    lead: 'Tailored measurements designed for clean drape across shoulders, chest, and waist.',
    sections: [
      {
        heading: 'Fit guidance',
        body: 'Select your usual blazer size. If you are between sizes or prefer layering over knitwear, choose the larger size.',
      },
    ],
  },
  contact: {
    title: 'Contact us',
    lead: 'Our styling and client care desk responds within one business day.',
    sections: [
      {
        heading: 'Client atelier',
        body: 'Monday to Saturday, 10:00 AM – 7:00 PM IST · concierge@arenvogue.example · +91 44 2815 0000',
      },
    ],
  },
  about: {
    title: 'About Aren Vogue',
    lead: 'Contemporary tailoring crafted in warm earth tones, balanced proportions, and breathable wool blends.',
    sections: [
      {
        heading: 'Our philosophy',
        body: 'Aren Vogue bridges classic sartorial construction with everyday ease—building versatile blazers, three-piece suits, and wardrobe essentials made to outlast seasonal trends.',
      },
    ],
  },
  terms: {
    title: 'Terms and conditions',
    lead: 'Clear guidelines for browsing, ordering, and returns on the Aren Vogue storefront.',
    sections: [
      {
        heading: 'Demo storefront notice',
        body: 'Orders placed on this storefront simulate checkout and tracking locally in your browser. No real payments are charged.',
      },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    lead: 'Your preferences, wishlist, and bag are stored strictly in your own browser.',
    sections: [
      {
        heading: 'Local storage',
        body: 'Aren Vogue uses browser localStorage solely to preserve your shopping bag, wishlist, saved addresses, and demo order history.',
      },
    ],
  },
};

export function InfoView({ slug }: { slug: string }) {
  const page = INFO_PAGES[slug] || INFO_PAGES.about;

  return (
    <div className="max-w-[780px] mx-auto px-4 sm:px-8 py-12 space-y-6">
      <a href="#/" className="text-xs text-[#6E5643] hover:text-[#292522] inline-block">
        &larr; Back to home
      </a>
      <h1 className="text-2xl sm:text-3xl font-semibold uppercase text-[#292522]">{page.title}</h1>
      <p className="text-base text-[#6E5643]">{page.lead}</p>

      <div className="space-y-5 pt-2">
        {page.sections.map((s) => (
          <div key={s.heading} className="border border-[#C6A989] rounded-2xl p-6 space-y-2">
            <h2 className="text-xs uppercase tracking-[0.06em] font-semibold text-[#3C2415]">{s.heading}</h2>
            <p className="text-sm text-[#292522] leading-relaxed">{s.body}</p>
          </div>
        ))}

        {slug === 'size-guide' && (
          <div className="border border-[#C6A989] rounded-2xl p-6 overflow-x-auto">
            <table className="w-full border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b border-[#C6A989] text-[#3C2415]">
                  <th className="py-2 text-left font-semibold">Size</th>
                  <th className="py-2 text-left font-semibold">Chest (in)</th>
                  <th className="py-2 text-left font-semibold">Waist (in)</th>
                  <th className="py-2 text-left font-semibold">Shoe (UK)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['S', '36', '28–30', '6'],
                  ['M', '38', '30–32', '7'],
                  ['L', '40', '32–34', '8'],
                  ['XL', '42', '34–36', '9'],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-[#C6A989]/50">
                    {row.map((cell) => (
                      <td key={cell} className="py-2.5 text-[#292522]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
