// Shared by the browser and the /api/messages function, so both enforce the same rules.

export interface PetLook {
  shape: number;
  color: number; // index into PX.COLORS, 0 = original
  cloth: number; // -1 = none
  acc: number[];
}

export interface PetDraft {
  name: string;
  message: string;
  look: PetLook;
}

export interface PetMessage extends PetDraft {
  id: string;
  createdAt: string;
}

/** "Click the panda": the shape to pick out of a few. */
export interface PetQuestion {
  target: number;
  options: number[];
}

export interface PetChallenge extends PetQuestion {
  token: string;
}

// Animals everyone recognises: cat, rabbit, panda, cow, elephant, giraffe, duck, penguin, frog, whale.
const FAMILIAR = [0, 2, 4, 10, 12, 13, 14, 16, 18, 22];

export function makeQuestion(): PetQuestion {
  const left = [...FAMILIAR];
  const options = Array.from({ length: 4 }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  return { options, target: options[Math.floor(Math.random() * options.length)] };
}

export const NAME_MAX = 24;
export const MESSAGE_MAX = 500;
/** Up to this many characters the pet says it in a bubble; longer messages travel in an envelope. */
export const BUBBLE_MAX = 40;

export const isLetter = (message: string) => message.length > BUBBLE_MAX;

// Sizes of the lists in lib/pixelPets.js (kept here so the API doesn't load the renderer).
export const COUNTS = { shapes: 24, colors: 13, clothes: 20, acc: 20 };
const MAX_ACC = 5; // one per body slot

const isIndex = (v: unknown, count: number, min = 0): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) < count;

// Drops control and bidi-override characters and collapses whitespace.
const clean = (v: unknown) =>
  typeof v === 'string'
    ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim()
    : '';

export type Checked = { ok: true; draft: PetDraft } | { ok: false; error: string };

export function checkDraft(input: any): Checked {
  const message = clean(input?.message);
  const name = clean(input?.name);
  const look = input?.look;
  if (!message) return { ok: false, error: 'Pesannya masih kosong.' };
  if (message.length > MESSAGE_MAX) return { ok: false, error: `Pesan maksimal ${MESSAGE_MAX} karakter.` };
  if (name.length > NAME_MAX) return { ok: false, error: `Nama maksimal ${NAME_MAX} karakter.` };
  if (
    !isIndex(look?.shape, COUNTS.shapes) ||
    !isIndex(look?.color, COUNTS.colors) ||
    !isIndex(look?.cloth, COUNTS.clothes, -1) ||
    !Array.isArray(look?.acc) ||
    look.acc.length > MAX_ACC ||
    new Set(look.acc).size !== look.acc.length ||
    !look.acc.every((a: unknown) => isIndex(a, COUNTS.acc))
  ) {
    return { ok: false, error: 'Tampilan hewannya tidak dikenali.' };
  }
  return {
    ok: true,
    draft: { name, message, look: { shape: look.shape, color: look.color, cloth: look.cloth, acc: [...look.acc] } },
  };
}
