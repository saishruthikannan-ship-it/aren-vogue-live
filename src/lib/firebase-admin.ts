import crypto from 'node:crypto';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

export interface DecodedIdToken {
  uid: string;
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
  auth_time?: number;
  [key: string]: unknown;
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let certCache: CertCache | null = null;

function decodeBase64Url(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

async function getGooglePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certCache && certCache.expiresAt > now) {
    return certCache.certs;
  }

  const res = await fetch(FIREBASE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status}).`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;

  certCache = {
    certs,
    expiresAt: now + Math.max(60_000, maxAgeMs),
  };
  return certs;
}

export class InvalidAuthTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAuthTokenError';
  }
}

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

function parseJwtJsonSegment(segment: string, label: string): Record<string, unknown> {
  if (!BASE64URL_RE.test(segment)) {
    throw new InvalidAuthTokenError(`Malformed Firebase ID token ${label}.`);
  }
  try {
    const parsed: unknown = JSON.parse(decodeBase64Url(segment).toString('utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new InvalidAuthTokenError(`Malformed Firebase ID token ${label}.`);
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof InvalidAuthTokenError) throw err;
    throw new InvalidAuthTokenError(`Malformed Firebase ID token ${label}.`);
  }
}

export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new InvalidAuthTokenError('Malformed Firebase ID token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  if (!BASE64URL_RE.test(signatureB64)) {
    throw new InvalidAuthTokenError('Malformed Firebase ID token signature.');
  }

  const header = parseJwtJsonSegment(headerB64, 'header') as {
    alg?: unknown;
    kid?: unknown;
  };
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new InvalidAuthTokenError('Unsupported Firebase ID token header.');
  }

  let certs = await getGooglePublicCerts(false);
  let pem = certs[header.kid];
  if (!pem) {
    certs = await getGooglePublicCerts(true);
    pem = certs[header.kid];
  }
  if (!pem) {
    throw new InvalidAuthTokenError('Unknown Firebase ID token signing key.');
  }

  const x509 = new crypto.X509Certificate(pem);
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = decodeBase64Url(signatureB64);
  if (!verifier.verify(x509.publicKey, signature)) {
    throw new InvalidAuthTokenError('Invalid Firebase ID token signature.');
  }

  const payload = parseJwtJsonSegment(payloadB64, 'payload') as Partial<DecodedIdToken>;
  const nowSec = Math.floor(Date.now() / 1000);
  const clockSkewSec = 5;
  const expectedIssuer = `https://securetoken.google.com/${firebaseConfig.projectId}`;

  if (payload.iss !== expectedIssuer) {
    throw new InvalidAuthTokenError('Invalid Firebase ID token issuer.');
  }
  if (payload.aud !== firebaseConfig.projectId) {
    throw new InvalidAuthTokenError('Invalid Firebase ID token audience.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
    throw new InvalidAuthTokenError('Invalid Firebase ID token subject.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec - clockSkewSec) {
    throw new InvalidAuthTokenError('Firebase ID token has expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + clockSkewSec) {
    throw new InvalidAuthTokenError('Firebase ID token issued-at time is invalid.');
  }
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + clockSkewSec) {
    throw new InvalidAuthTokenError('Firebase ID token auth_time is invalid.');
  }

  return {
    ...payload,
    uid: payload.sub,
    sub: payload.sub,
    iss: payload.iss,
    aud: payload.aud,
    iat: payload.iat,
    exp: payload.exp,
  };
}

export const adminAuth = {
  verifyIdToken: verifyFirebaseIdToken,
};
