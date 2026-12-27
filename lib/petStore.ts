import { createHash } from 'node:crypto';
import type { PetDraft, PetMessage } from './petMessage.js';

export type Query = (text: string, params?: unknown[]) => Promise<Record<string, any>[]>;

const SHOWN = 40; // newest messages sent to the page
// Messages one visitor may send per period.
const LIMITS: [count: number, period: string][] = [
  [1, '30 seconds'],
  [3, '10 minutes'],
  [10, '1 day'],
];

const toMessage = (r: Record<string, any>): PetMessage => ({
  id: String(r.id),
  name: r.name,
  message: r.message,
  look: { shape: r.shape, color: r.color, cloth: r.cloth, acc: typeof r.acc === 'string' ? JSON.parse(r.acc) : r.acc },
  createdAt: new Date(r.created_at).toISOString(),
});

/** Guestbook storage. To take a message off the site, set hidden = true on its row. */
export function createPetStore(query: Query, salt: string) {
  let ready: Promise<unknown> | null = null;
  const setup = () => {
    ready ??= Promise.all([
      query('create table if not exists pet_challenges (id text primary key, used_at timestamptz not null default now())'),
      query(`create table if not exists pet_messages (
      id bigint generated always as identity primary key,
      name text not null,
      message text not null,
      shape smallint not null,
      color smallint not null,
      cloth smallint not null,
      acc jsonb not null,
      visitor text not null,
      hidden boolean not null default false,
      created_at timestamptz not null default now()
    )`),
    ]).catch((error) => {
      ready = null; // try again on the next request
      throw error;
    });
    return ready;
  };

  return {
    async list(): Promise<PetMessage[]> {
      await setup();
      const rows = await query(
        `select id, name, message, shape, color, cloth, acc, created_at
         from pet_messages where not hidden order by id desc limit ${SHOWN}`
      );
      return rows.map(toMessage);
    },

    /** Marks a bot check as used. False when it already was. */
    async useChallenge(id: string): Promise<boolean> {
      await setup();
      await query(`delete from pet_challenges where used_at < now() - interval '1 day'`);
      const rows = await query('insert into pet_challenges (id) values ($1) on conflict do nothing returning id', [id]);
      return rows.length > 0;
    },

    /** Returns null when this visitor has sent too many messages recently. */
    async add(draft: PetDraft, ip: string): Promise<PetMessage | null> {
      await setup();
      // Only a salted hash is stored, never the IP address itself.
      const visitor = createHash('sha256').update(salt + ip).digest('hex').slice(0, 32);
      const { shape, color, cloth, acc } = draft.look;
      const rows = await query(
        `insert into pet_messages (name, message, shape, color, cloth, acc, visitor)
         select $1::text, $2::text, $3::smallint, $4::smallint, $5::smallint, $6::jsonb, $7::text
         where ${LIMITS.map(
           ([count, period]) =>
             `(select count(*) from pet_messages where visitor = $7::text and created_at > now() - interval '${period}') < ${count}`
         ).join(' and ')}
         returning id, name, message, shape, color, cloth, acc, created_at`,
        [draft.name, draft.message, shape, color, cloth, JSON.stringify(acc), visitor]
      );
      return rows[0] ? toMessage(rows[0]) : null;
    },
  };
}
