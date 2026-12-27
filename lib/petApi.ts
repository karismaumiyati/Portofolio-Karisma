import { neon } from '@neondatabase/serverless';
import { issueChallenge, readChallenge } from './petGuard.js';
import { checkDraft } from './petMessage.js';
import { createPetStore, type Query } from './petStore.js';

const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  });

export function createPetApi(query: Query, secret: string) {
  const store = createPetStore(query, secret);
  return {
    async list() {
      return json({ messages: await store.list() }, 200, 'public, s-maxage=15, stale-while-revalidate=60');
    },

    async challenge() {
      return json(issueChallenge(secret));
    },

    async post(request: Request) {
      let body: any;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'Data pesannya tidak terbaca.' }, 400);
      }
      const checked = checkDraft(body);
      if (checked.ok === false) return json({ error: checked.error }, 400);

      // `website` is invisible on the page, so only a bot fills it in.
      const challenge = body.website ? null : readChallenge(body.token, secret);
      if (!challenge || !(await store.useChallenge(challenge.id))) {
        return json({ error: 'Pengecekannya sudah tidak berlaku. Coba sekali lagi ya.' }, 403);
      }
      if (body.pick !== challenge.answer) return json({ error: 'Hewannya belum tepat. Coba lagi ya.' }, 403);

      const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
      const message = await store.add(checked.draft, ip);
      if (!message) return json({ error: 'Kamu baru saja kirim pesan. Tunggu beberapa menit ya.' }, 429);
      return json({ message }, 201);
    },
  };
}

type PetApi = ReturnType<typeof createPetApi>;
let api: PetApi | null = null;

const connect = () => {
  if (api) return api;
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL is not set: connect a Neon database to this Vercel project.');
  const sql = neon(url);
  api = createPetApi((text, params) => sql.query(text, params as any[]), url);
  return api;
};

/** Runs a handler against the live database and turns crashes into a readable error. */
export async function withApi(run: (api: PetApi) => Promise<Response>) {
  try {
    return await run(connect());
  } catch (error) {
    console.error(error);
    return json({ error: 'Kotak pesannya lagi bermasalah. Coba lagi nanti ya.' }, 500);
  }
}
