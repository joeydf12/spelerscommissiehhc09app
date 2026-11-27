import crypto from 'crypto';
import { cookies } from 'next/headers';

const COOKIE = 'sr_admin';
const MAX_AGE_S = 60 * 60 * 12; // 12 uur

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error('SESSION_SECRET ontbreekt.');
  return s;
}

function sign(v) {
  return crypto.createHmac('sha256', secret()).update(v).digest('hex');
}

export function checkPin(pin) {
  const expected = process.env.ADMIN_PIN;
  if (!expected) return false;
  const a = Buffer.from(String(pin ?? ''));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function makeToken() {
  const exp = String(Date.now() + MAX_AGE_S * 1000);
  return exp + '.' + sign('admin:' + exp);
}

function verifyToken(token) {
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign('admin:' + exp);
  if (sig.length !== good.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}

export async function isAdmin() {
  try {
    const c = await cookies();
    return verifyToken(c.get(COOKIE)?.value);
  } catch {
    return false;
  }
}

export async function setAdminCookie() {
  const c = await cookies();
  c.set(COOKIE, makeToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE_S,
  });
}

export async function clearAdminCookie() {
  const c = await cookies();
  c.delete(COOKIE);
}
