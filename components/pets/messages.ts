/// <reference types="vite/client" />
import { checkDraft, type PetDraft, type PetMessage } from '../../lib/petMessage';

// `npm run dev` has no /api, so the local preview keeps messages in this browser only.
const LOCAL = import.meta.env.DEV;
const KEY = 'pixel-pet-messages';

const readLocal = (): PetMessage[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
};

export async function loadMessages(): Promise<PetMessage[]> {
  if (LOCAL) return readLocal();
  const response = await fetch('/api/messages');
  if (!response.ok) throw new Error(`GET /api/messages: ${response.status}`);
  return (await response.json()).messages;
}

/** Throws an Error whose message can be shown to the visitor. */
export async function sendMessage(draft: PetDraft): Promise<PetMessage> {
  const checked = checkDraft(draft);
  if (checked.ok === false) throw new Error(checked.error);
  if (LOCAL) {
    const message = { ...checked.draft, id: `local-${Date.now()}`, createdAt: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify([message, ...readLocal()].slice(0, 40)));
    return message;
  }
  let response: Response;
  try {
    response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(checked.draft),
    });
  } catch {
    throw new Error('Tidak bisa terhubung. Cek internetmu, lalu coba lagi.');
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.message) throw new Error(body?.error ?? 'Pesannya gagal terkirim. Coba lagi ya.');
  return body.message;
}
