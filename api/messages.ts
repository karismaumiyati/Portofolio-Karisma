// Vercel Function behind the pixel pet guestbook: GET lists messages, POST adds one.
import { neon } from '@neondatabase/serverless';
import { checkDraft } from '../lib/petMessage.js';
import { createPetStore } from '../lib/petStore.js';

let store: ReturnType<typeof createPetStore> | null = null;
const getStore = () => {
  if (store) return store;
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL is not set: connect a Neon database to this Vercel project.');
  const sql = neon(url);
  store = createPetStore((text, params) => sql.query(text, params as any[]), url);
  return store;
};

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

const failed = (error: unknown) => {
  console.error(error);
  return json({ error: 'Kotak pesannya lagi bermasalah. Coba lagi nanti ya.' }, 500);
};

export async function GET() {
  try {
    const messages = await getStore().list();
    return json({ messages }, 200, { 'cache-control': 'public, s-maxage=15, stale-while-revalidate=60' });
  } catch (error) {
    return failed(error);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Data pesannya tidak terbaca.' }, 400);
  }
  const checked = checkDraft(body);
  if (checked.ok === false) return json({ error: checked.error }, 400);
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    const message = await getStore().add(checked.draft, ip);
    if (!message) return json({ error: 'Kamu sudah kirim beberapa pesan. Tunggu 10 menit ya.' }, 429);
    return json({ message }, 201);
  } catch (error) {
    return failed(error);
  }
}
