import PX from '../../lib/pixelPets.js';
import type { PetLook } from '../../lib/petMessage';

export { PX };

// The animal is 36 wide; the stage leaves 12 on both sides so a carried envelope fits and flipping stays centered.
export const STAGE_W = 60;
export const STAGE_X = 12;
export const STAGE_H = PX.H;

export type Anim = 'idle' | 'walk' | 'fly';

interface Bitmap {
  canvas: HTMLCanvasElement;
  cup: [number, number];
  top: number; // first row with a pixel
}

const cache = new Map<string, Bitmap>();

export function petBitmap(look: PetLook, anim: Anim = 'idle', frame = 0): Bitmap {
  const key = `${look.shape}|${look.color}|${look.cloth}|${look.acc.join()}|${anim}|${frame}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  canvas.width = PX.W;
  canvas.height = PX.H;
  const ctx = canvas.getContext('2d')!;
  const layers = PX.render({
    shape: look.shape,
    color: PX.COLORS[look.color]?.[1],
    cloth: look.cloth,
    acc: look.acc,
    anim,
    frame,
  });
  let top = PX.H;
  for (const layer of layers) {
    for (const [p, color] of layer.px) {
      const y = Math.floor(p / PX.W);
      top = Math.min(top, y);
      ctx.fillStyle = color;
      ctx.fillRect(p % PX.W, y, 1, 1);
    }
  }
  if (cache.size > 1200) cache.clear();
  const bitmap = { canvas, cup: layers.cup, top };
  cache.set(key, bitmap);
  return bitmap;
}

const ENVELOPE = [
  'kkkkkkkkkkkkk',
  'kdwwwwwwwwwdk',
  'kwdwwwwwwwdwk',
  'kwwdwwwwwdwwk',
  'kwwwdrrrdwwwk',
  'kwwwwrrrwwwwk',
  'kwwwwwrwwwwwk',
  'kwwwwwwwwwwwk',
  'kkkkkkkkkkkkk',
];
const ENVELOPE_COLORS: Record<string, string> = { k: '#4a2f3f', w: '#fff6e3', d: '#d9b98f', r: '#e2504c' };

const drawGrid = (ctx: CanvasRenderingContext2D, rows: string[], colors: Record<string, string>, x: number, y: number) =>
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (!colors[ch]) return;
      ctx.fillStyle = colors[ch];
      ctx.fillRect(x + i, y + j, 1, 1);
    })
  );

/** Draws the pet (and the envelope it carries) with the stage's top-left corner at x, y. */
export function drawPet(
  ctx: CanvasRenderingContext2D,
  look: PetLook,
  { anim = 'idle', frame = 0, envelope = false, x = 0, y = 0 }: { anim?: Anim; frame?: number; envelope?: boolean; x?: number; y?: number } = {}
) {
  const { canvas, cup } = petBitmap(look, anim, frame);
  ctx.drawImage(canvas, x + STAGE_X, y);
  // Held at the mouth, but never lower than the ground line.
  if (envelope) drawGrid(ctx, ENVELOPE, ENVELOPE_COLORS, x + STAGE_X + cup[0] - 1, y + Math.min(cup[1], 32));
}

/** Picking an accessory replaces the one on the same body part; picking it again takes it off. */
export const toggleAcc = (acc: number[], i: number) =>
  acc.includes(i) ? acc.filter((a) => a !== i) : [...acc.filter((a) => PX.ACC[a].slot !== PX.ACC[i].slot), i];

const pick = (n: number) => Math.floor(Math.random() * n);

export function randomLook(): PetLook {
  const slots = ['kepala', 'wajah', 'leher', 'tangan', 'punggung'].filter(() => Math.random() < 0.35);
  return {
    shape: pick(PX.SHAPES.length),
    color: Math.random() < 0.6 ? 0 : 1 + pick(PX.COLORS.length - 1),
    cloth: pick(PX.CLOTHES.length),
    acc: slots.map((slot) => {
      const options = PX.ACC.flatMap((a, i) => (a.slot === slot ? [i] : []));
      return options[pick(options.length)];
    }),
  };
}

const find = (list: { n: string }[], name: string) => list.findIndex((item) => item.n === name);

// The host in the corner: a cow in suit and tie, magician's hat and sunglasses.
export const COW: PetLook = {
  shape: find(PX.SHAPES, 'Sapi'),
  color: 0,
  cloth: find(PX.CLOTHES, 'Jas dan dasi'),
  acc: [find(PX.ACC, 'Topi sulap'), find(PX.ACC, 'Kacamata hitam')],
};

const look = (shape: string, cloth: string, ...acc: string[]): PetLook => ({
  shape: find(PX.SHAPES, shape),
  color: 0,
  cloth: find(PX.CLOTHES, cloth),
  acc: acc.map((a) => find(PX.ACC, a)),
});

// Walk around without a message, so the floor isn't empty before visitors write.
export const RESIDENTS: PetLook[] = [look('Kucing', 'Hoodie', 'Headphone'), look('Pinguin', 'Sweter salju', 'Syal'), look('Bebek', 'Jas hujan')];
