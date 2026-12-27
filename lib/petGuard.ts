import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { makeQuestion, type PetChallenge } from './petMessage.js';

// Bot check for the guestbook: a signed, single-use question. The server only has to remember used ones.
const MAX_AGE = 2 * 60 * 60 * 1000;
/** Nobody dresses a pet, writes and answers faster than this. */
export const MIN_AGE = 3000;

const sign = (payload: string, secret: string) => createHmac('sha256', `pet-challenge:${secret}`).update(payload).digest('base64url');

export function issueChallenge(secret: string, now = Date.now()): PetChallenge {
  const question = makeQuestion();
  const payload = Buffer.from(JSON.stringify({ t: now, n: randomBytes(12).toString('hex'), a: question.target })).toString('base64url');
  return { ...question, token: `${payload}.${sign(payload, secret)}` };
}

/** Returns the question's id and answer, or null when the token is forged, too old or answered too fast. */
export function readChallenge(token: unknown, secret: string, now = Date.now()): { id: string; answer: number } | null {
  if (typeof token !== 'string' || token.length > 400) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(payload, secret));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const { t, n, a } = JSON.parse(Buffer.from(payload, 'base64url').toString());
  const age = now - t;
  return age >= MIN_AGE && age <= MAX_AGE ? { id: n, answer: a } : null;
}
