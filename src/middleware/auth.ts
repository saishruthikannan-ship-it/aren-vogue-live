import type { NextFunction, Request, Response } from 'express';
import { InvalidAuthTokenError, adminAuth, type DecodedIdToken } from '../lib/firebase-admin.ts';
import { getOrCreateUser, getUserByUid } from '../db/queries.ts';
import type { DbUser } from '../db/schema.ts';

export interface AuthenticatedRequest extends Request {
  firebaseUser?: DecodedIdToken;
  dbUser?: DbUser;
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    const { user } = await getOrCreateUser({
      uid: decoded.uid,
      email: decoded.email || '',
      fullName: decoded.name || '',
    });
    req.dbUser = user;
    next();
  } catch (err) {
    if (err instanceof InvalidAuthTokenError) {
      res.status(401).json({ success: false, message: 'Your session expired or is invalid. Please sign in again.' });
      return;
    }
    console.error('Auth verification failed:', err);
    res.status(401).json({ success: false, message: 'Your session expired or is invalid. Please sign in again.' });
  }
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    const existing = await getUserByUid(decoded.uid);
    if (existing) {
      req.dbUser = existing;
    }
  } catch {
    // Treat invalid optional tokens as unauthenticated.
  }
  next();
}

export async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    if (!req.dbUser || req.dbUser.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Administrator access required.' });
      return;
    }
    next();
  });
}
