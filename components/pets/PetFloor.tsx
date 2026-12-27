import React, { useCallback, useEffect, useRef, useState } from 'react';
import { isLetter, type PetLook, type PetMessage } from '../../lib/petMessage';
import { prefersReducedMotion } from '../../hooks/useInView';
import { LetterDialog } from './LetterDialog';
import { loadMessages } from './messages';
import { Bubble } from './parts';
import { type Anim, COW, drawPet, petBitmap, PX, RESIDENTS, STAGE_H, STAGE_W } from './sprites';
import { Wardrobe } from './Wardrobe';
import './pets.css';

// Screen px per sprite px: about 1.5 (a bit smaller on phones), but always a whole number of device pixels so the pixels stay square.
const DPR = window.devicePixelRatio || 1;
const TARGET = Math.min(window.innerWidth, window.innerHeight) < 600 ? 1.25 : 1.5;
const SCALE = Math.max(1, Math.round(TARGET * DPR)) / DPR;
const BODY = PX.W * SCALE;
const MIN_PETS = 3;

interface Walker {
  key: string;
  look: PetLook;
  message?: PetMessage;
}

interface Motion {
  x: number;
  dir: 1 | -1;
  y: number;
  vy: number;
  rest: number;
  fly: number;
  drawn: string;
}

interface Nodes {
  root: HTMLButtonElement | null;
  canvas: HTMLCanvasElement | null;
}

const residents: Walker[] = RESIDENTS.map((look, i) => ({ key: `resident-${i}`, look }));
const toWalker = (message: PetMessage): Walker => ({ key: message.id, look: message.look, message });
const FLY_S = 1.2;

const paint = (canvas: HTMLCanvasElement | null, look: PetLook, anim: Anim, frame: number, envelope = false) => {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  drawPet(ctx, look, { anim, frame, envelope });
};

// The cow wears black on a dark page, so it gets a light outline.
const paintCow = (canvas: HTMLCanvasElement | null, frame: number) => {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  paint(canvas, COW, 'idle', frame);
  const outline = document.createElement('canvas');
  outline.width = STAGE_W;
  outline.height = STAGE_H;
  const o = outline.getContext('2d')!;
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.drawImage(canvas, x, y);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = '#fff9ec';
  o.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(outline, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
};

const headroom = (look: PetLook) => (STAGE_H - petBitmap(look).top) * SCALE;

const Stage: React.FC<{ canvasRef: (el: HTMLCanvasElement | null) => void }> = ({ canvasRef }) => (
  <canvas
    ref={canvasRef}
    aria-hidden="true"
    width={STAGE_W}
    height={STAGE_H}
    className="pet-stage pet-pixels"
    style={{ width: STAGE_W * SCALE, height: STAGE_H * SCALE }}
  />
);

/**
 * Visitors' pets strolling along the bottom of the editor, each carrying a message.
 * When one walks off the edge the next message comes in, so every message gets its turn.
 */
export const PetFloor: React.FC = () => {
  const floorRef = useRef<HTMLDivElement>(null);
  const cowRef = useRef<HTMLButtonElement>(null);
  const cowCanvas = useRef<HTMLCanvasElement | null>(null);
  const nodes = useRef(new Map<string, Nodes>());
  const motions = useRef(new Map<string, Motion>());
  const pool = useRef<Walker[]>([]);
  const cursor = useRef(0);
  const walkersRef = useRef<Walker[]>([]);
  const [walkers, setWalkers] = useState<Walker[]>([]);
  const [open, setOpen] = useState(false);
  const [letter, setLetter] = useState<PetMessage | null>(null);

  const show = useCallback((next: Walker[]) => {
    walkersRef.current = next;
    const keys = new Set(next.map((w) => w.key));
    for (const key of motions.current.keys()) if (!keys.has(key)) motions.current.delete(key);
    setWalkers(next);
  }, []);

  const capacity = () => Math.max(2, Math.min(7, Math.floor((floorRef.current?.clientWidth ?? 0) / 190)));

  const enter = (walker: Walker, x: number, dir: 1 | -1) =>
    motions.current.set(walker.key, { x, dir, y: 0, vy: 0, rest: 0, fly: 0, drawn: '' });

  // Next message that isn't on the floor yet.
  const nextWalker = (current: Walker[]) => {
    const busy = new Set(current.map((w) => w.key));
    for (let i = 0; i < pool.current.length; i++) {
      const candidate = pool.current[cursor.current++ % pool.current.length];
      if (!busy.has(candidate.key)) return candidate;
    }
    return null;
  };

  useEffect(() => {
    let cancelled = false;
    const start = (messages: PetMessage[]) => {
      if (cancelled) return;
      const list = messages.map(toWalker);
      pool.current = list.length < MIN_PETS ? [...list, ...residents] : list;
      const first = pool.current.slice(0, capacity());
      cursor.current = first.length;
      const room = Math.max(0, (floorRef.current?.clientWidth ?? 0) - 150 - BODY);
      motions.current.clear();
      first.forEach((w, i) => enter(w, (room * (i + 0.5)) / first.length, i % 2 ? -1 : 1));
      show(first);
    };
    loadMessages()
      .then(start)
      .catch((error) => {
        console.warn('Pesan hewan tidak bisa dimuat', error);
        start([]);
      });
    return () => {
      cancelled = true;
    };
  }, [show]);

  useEffect(() => {
    const still = prefersReducedMotion();
    let frameId = 0;
    let last = performance.now();
    let cowDrawn = '';

    const step = (now: number) => {
      if (!still) frameId = requestAnimationFrame(step);
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      const t = now / 1000;
      const width = floorRef.current?.clientWidth ?? 0;
      const idleFrame = still ? 0 : t % 3 > 2.8 ? 3 : Math.floor(t * 1.6) % 3;

      if (cowDrawn !== `${idleFrame}`) {
        paintCow(cowCanvas.current, idleFrame);
        cowDrawn = `${idleFrame}`;
      }

      // Bubbles never overlap: whoever comes first keeps theirs, the other hides until there's room.
      const taken: [number, number][] = [];
      const cow = cowRef.current;
      const cowBubble = cow?.querySelector<HTMLElement>('.pet-bubble');
      if (cow && cowBubble) {
        const right = cow.offsetLeft + cow.offsetWidth;
        taken.push([right - cowBubble.offsetWidth, right]);
      }

      let leaving: string[] = [];
      for (const w of walkersRef.current) {
        const m = motions.current.get(w.key);
        const node = nodes.current.get(w.key);
        if (!m || !node?.root) continue;
        const shape = PX.SHAPES[w.look.shape];
        const held = node.root.matches(':hover, :focus-visible');

        if (!still) {
          if (m.fly > 0) {
            m.fly = Math.max(0, m.fly - dt);
            m.x += m.dir * 32 * SCALE * dt;
            m.y = -14 * Math.min(1, Math.sin(Math.PI * (1 - m.fly / FLY_S)) * 1.5);
            if (!m.fly) m.y = 0;
          } else if (m.rest > 0) m.rest -= dt;
          else if (!held) {
            const hop = shape.hop ? [0.2, 1.7, 1.6, 0.5][Math.floor(t * shape.fps) % 4] : 1;
            m.x += m.dir * shape.speed * SCALE * hop * dt;
            if (Math.random() < dt * 0.12 && m.x > 0 && m.x < width - BODY) m.rest = 1.5 + Math.random() * 2;
          }
          if (!m.fly && (m.vy || m.y < 0)) {
            m.vy += 170 * dt;
            m.y += m.vy * dt;
            if (m.y >= 0) m.y = m.vy = 0;
          }
          if (m.x > width + 24 || m.x < -BODY - 24) leaving.push(w.key);
        }

        const idle = still || held || m.rest > 0;
        const anim: Anim = m.fly ? 'fly' : idle ? 'idle' : 'walk';
        const frame = m.fly ? Math.floor(t * 10) % 4 : idle ? idleFrame : Math.floor(t * shape.fps) % 4;
        const drawn = `${anim}${frame}${m.dir}`;
        if (drawn !== m.drawn && node.canvas) {
          paint(node.canvas, w.look, anim, frame, !!w.message && isLetter(w.message.message));
          node.canvas.style.scale = `${m.dir} 1`;
          m.drawn = drawn;
        }
        node.root.style.transform = `translate(${Math.round(m.x)}px, ${Math.round(m.y * SCALE)}px)`;

        const bubble = node.root.querySelector<HTMLElement>('.pet-bubble');
        if (bubble) {
          const half = bubble.offsetWidth / 2;
          const center = m.x + BODY / 2;
          const shift = Math.max(half + 4, Math.min(width - half - 4, center)) - center;
          const box: [number, number] = [center + shift - half - 6, center + shift + half + 6];
          const free = Math.abs(shift) < half - 10 && !taken.some(([a, b]) => box[0] < b && box[1] > a);
          if (free) taken.push(box);
          bubble.style.setProperty('--shift', `${Math.round(shift)}px`);
          bubble.dataset.hidden = String(!free);
        }
      }

      if (leaving.length) {
        let next = walkersRef.current.filter((w) => !leaving.includes(w.key));
        const limit = capacity();
        while (next.length < limit) {
          const walker = nextWalker(next);
          if (!walker) break;
          const fromLeft = Math.random() < 0.5;
          enter(walker, fromLeft ? -BODY - 20 : width + 20, fromLeft ? 1 : -1);
          next = [...next, walker];
        }
        show(next);
      }
    };

    frameId = requestAnimationFrame(step);
    if (!still) return () => cancelAnimationFrame(frameId);
    // Reduced motion: one still picture, redrawn when the floor changes size.
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(step);
    });
    if (floorRef.current) observer.observe(floorRef.current);
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [show, walkers]);

  const poke = (w: Walker) => {
    if (w.message && isLetter(w.message.message)) {
      setLetter(w.message);
      return;
    }
    const m = motions.current.get(w.key);
    if (!m || m.fly || m.y || prefersReducedMotion()) return;
    m.rest = 0;
    if (PX.SHAPES[w.look.shape].klik === 'terbang') m.fly = FLY_S;
    else m.vy = -68;
  };

  // A new message's pet steps out from next to the cow right away.
  const handleSent = (message: PetMessage) => {
    const walker = toWalker(message);
    pool.current = [walker, ...pool.current];
    const width = floorRef.current?.clientWidth ?? 0;
    const kept = walkersRef.current.slice(0, Math.max(1, capacity() - 1));
    enter(walker, Math.max(0, width - 260), -1);
    show([walker, ...kept]);
  };

  const register = (key: string, part: Partial<Nodes>) => {
    const node = nodes.current.get(key) ?? { root: null, canvas: null };
    Object.assign(node, part);
    if (!node.root && !node.canvas) nodes.current.delete(key);
    else nodes.current.set(key, node);
  };

  return (
    <>
      <div ref={floorRef} role="region" aria-label="Pesan pengunjung" className="pet-ui pet-floor">
        {walkers.map((w) => {
          const text = w.message?.message ?? '';
          const long = isLetter(text);
          const from = w.message?.name || 'Anonim';
          const animal = PX.SHAPES[w.look.shape].n;
          return (
            <button
              key={w.key}
              ref={(el) => register(w.key, { root: el })}
              type="button"
              className={`pet-walker ${long ? 'pet-has-letter' : ''}`}
              style={{ width: BODY, height: headroom(w.look) }}
              aria-label={!w.message ? animal : long ? `Buka surat dari ${from}` : `${from}: ${text}`}
              onClick={() => poke(w)}
            >
              <Stage canvasRef={(el) => register(w.key, { canvas: el })} />
              {w.message && !long && <Bubble>{text}</Bubble>}
            </button>
          );
        })}
        <button
          ref={cowRef}
          type="button"
          className="pet-walker pet-cow"
          style={{ width: BODY, height: headroom(COW) }}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <Stage canvasRef={(el) => { cowCanvas.current = el; }} />
          <Bubble>Tinggalkan pesan!</Bubble>
        </button>
      </div>
      {open && <Wardrobe onClose={() => setOpen(false)} onSent={handleSent} />}
      {letter && <LetterDialog message={letter} onClose={() => setLetter(null)} />}
    </>
  );
};
export default PetFloor;
