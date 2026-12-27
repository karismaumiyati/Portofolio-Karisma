import React, { useEffect, useMemo, useRef, useState } from 'react';
import { isLetter, MESSAGE_MAX, NAME_MAX, type PetChallenge, type PetLook, type PetMessage } from '../../lib/petMessage';
import { prefersReducedMotion } from '../../hooks/useInView';
import { loadChallenge, sendMessage } from './messages';
import { Bubble, ICONS, PetPicture, PixelIcon } from './parts';
import { paintRoom, ROOM_H, ROOM_W } from './room';
import { drawPet, petBitmap, PX, randomLook, STAGE_H, STAGE_W, toggleAcc } from './sprites';

const START: PetLook = { shape: 0, color: 0, cloth: -1, acc: [] };
const PET_X = 30; // stage position in the room: centered on the rug
const PET_Y = 18;
const CHECK_MS = 3200; // the server turns down answers that come sooner than 3 seconds
const DOOR_MS = 700; // keep in sync with .pet-door in pets.css

const CHECK_LOOKS: PetLook[] = PX.SHAPES.map((_, shape) => ({ ...START, shape }));

interface ShelfItem {
  key: string;
  label: string;
  look: PetLook;
  on: boolean;
  pick: () => void;
}

const Shelf: React.FC<{ title: string; items: ShelfItem[] }> = ({ title, items }) => {
  const rail = useRef<HTMLDivElement>(null);
  const slide = (dir: number) =>
    rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  return (
    <section className="pet-shelf" aria-label={title}>
      <h3>{title}</h3>
      <div className="pet-shelf-row">
        <button type="button" className="pet-btn pet-arrow" aria-label={`${title}: geser ke kiri`} onClick={() => slide(-1)}>
          <PixelIcon rows={ICONS.left} />
        </button>
        <div ref={rail} className="pet-rail">
          {items.map((item) => (
            <button key={item.key} type="button" className="pet-item" aria-pressed={item.on} aria-label={item.label} title={item.label} onClick={item.pick}>
              <PetPicture look={item.look} />
            </button>
          ))}
        </div>
        <button type="button" className="pet-btn pet-arrow" aria-label={`${title}: geser ke kanan`} onClick={() => slide(1)}>
          <PixelIcon rows={ICONS.right} />
        </button>
      </div>
    </section>
  );
};

/** Live view of the pet in its room, holding whatever is being written. */
const Display: React.FC<{ look: PetLook; text: string; children: React.ReactNode }> = ({ look, text, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const letter = isLetter(text);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const room = document.createElement('canvas');
    room.width = ROOM_W;
    room.height = ROOM_H;
    paintRoom(room.getContext('2d')!);
    let tick = 0;
    const draw = () => {
      ctx.drawImage(room, 0, 0);
      const t = tick++ % 14;
      drawPet(ctx, look, { frame: t === 13 ? 3 : Math.floor(t / 3) % 3, envelope: letter, x: PET_X, y: PET_Y });
    };
    draw();
    if (prefersReducedMotion()) return;
    const timer = window.setInterval(draw, 220);
    return () => window.clearInterval(timer);
  }, [look, letter]);

  const headTop = ((PET_Y + petBitmap(look).top) / ROOM_H) * 100;
  return (
    <div className="pet-display">
      <canvas ref={ref} width={ROOM_W} height={ROOM_H} className="pet-pixels" role="img" aria-label={`${PX.SHAPES[look.shape].n} pilihanmu`} />
      {text && !letter && (
        <div className="pet-display-bubble" style={{ bottom: `${100 - headTop}%`, left: `${((PET_X + STAGE_W / 2 + 4) / ROOM_W) * 100}%` }}>
          <Bubble>{text}</Bubble>
        </div>
      )}
      {children}
    </div>
  );
};

interface WardrobeProps {
  onClose: () => void;
  onSent: (message: PetMessage) => void;
}

export const Wardrobe: React.FC<WardrobeProps> = ({ onClose, onSent }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [doors, setDoors] = useState<'shut' | 'open'>('shut');
  const [look, setLook] = useState<PetLook>(START);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [challenge, setChallenge] = useState<PetChallenge | null>(null);
  const [checking, setChecking] = useState(false); // message written, bot check showing
  const askedAt = useRef(0);
  const checkTitle = useRef<HTMLHeadingElement>(null);
  const website = useRef<HTMLInputElement>(null);
  const closing = useRef(false);
  const text = message.trim();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const timer = window.setTimeout(() => setDoors('open'), 120);
    return () => window.clearTimeout(timer);
  }, []);

  const ask = async () => {
    const next = await loadChallenge();
    askedAt.current = Date.now();
    setChallenge(next);
  };

  // Asked for early, so it's ready by the time the message is written.
  useEffect(() => {
    ask().catch(() => {});
  }, []);

  useEffect(() => {
    if (checking) checkTitle.current?.focus();
  }, [checking, challenge]);

  // Doors swing shut first, then the dialog goes away.
  const close = (then?: () => void) => {
    if (closing.current) return;
    closing.current = true;
    setDoors('shut');
    window.setTimeout(
      () => {
        then?.();
        dialogRef.current?.close();
      },
      prefersReducedMotion() ? 0 : DOOR_MS + 80
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || closing.current) return;
    setSending(true);
    setError('');
    try {
      if (!challenge) await ask();
      setChecking(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setSending(false);
  };

  const answer = async (pick: number) => {
    if (sending || closing.current || !challenge) return;
    setSending(true);
    setError('');
    try {
      const wait = askedAt.current + CHECK_MS - Date.now();
      if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));
      const sent = await sendMessage({ name, message, look }, { challenge, pick, website: website.current?.value ?? '' });
      close(() => onSent(sent));
    } catch (err) {
      setError((err as Error).message);
      // A check only works once: get the next one.
      await ask().catch(() => {
        setChallenge(null);
        setChecking(false);
      });
      setSending(false);
    }
  };

  const shelves = useMemo(() => {
    const base = { ...look, cloth: -1, acc: [] };
    return {
      animals: PX.SHAPES.map((s, i) => ({
        key: s.n,
        label: s.n,
        look: { ...base, shape: i },
        on: look.shape === i,
        pick: () => setLook((l) => ({ ...l, shape: i })),
      })),
      clothes: [{ n: 'Tanpa baju' }, ...PX.CLOTHES].map((c, i) => ({
        key: c.n,
        label: c.n,
        look: { ...base, cloth: i - 1 },
        on: look.cloth === i - 1,
        pick: () => setLook((l) => ({ ...l, cloth: i - 1 })),
      })),
      extras: PX.ACC.map((a, i) => ({
        key: a.n,
        label: a.n,
        look: { ...base, acc: [i] },
        on: look.acc.includes(i),
        pick: () => setLook((l) => ({ ...l, acc: toggleAcc(l.acc, i) })),
      })),
    };
  }, [look]);

  return (
    <dialog
      ref={dialogRef}
      className="pet-ui pet-wardrobe"
      aria-labelledby="pet-wardrobe-title"
      data-doors={doors}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="pet-closet">
        <header className="pet-titlebar">
          <h2 id="pet-wardrobe-title">Lemari Hewan</h2>
          <button type="button" className="pet-btn pet-close" aria-label="Tutup lemari" onClick={() => close()}>
            <PixelIcon rows={ICONS.close} />
          </button>
        </header>

        <div className="pet-inside">
          <Shelf title="Hewan" items={shelves.animals} />

          <Display look={look} text={text}>
            <div className="pet-display-tools">
              <button type="button" className="pet-btn" onClick={() => setLook(randomLook())}>Acak</button>
              <button type="button" className="pet-btn" onClick={() => setLook((l) => ({ ...START, shape: l.shape }))}>Polos</button>
            </div>
          </Display>

          <div className="pet-side">
            <section aria-label="Warna">
              <h3>Warna</h3>
              <div className="pet-colors">
                {PX.COLORS.map(([label, hex], i) => (
                  <button
                    key={label}
                    type="button"
                    className="pet-color"
                    aria-label={label}
                    title={label}
                    aria-pressed={look.color === i}
                    data-original={i === 0 || undefined}
                    style={hex ? { backgroundColor: hex } : undefined}
                    onClick={() => setLook((l) => ({ ...l, color: i }))}
                  />
                ))}
              </div>
            </section>
            {checking && challenge && (
              <section className="pet-check" aria-labelledby="pet-check-title">
                <h3 id="pet-check-title" tabIndex={-1} ref={checkTitle}>Klik {PX.SHAPES[challenge.target].n}</h3>
                <p>Biar kami tahu kamu bukan bot.</p>
                <div className="pet-check-options">
                  {challenge.options.map((shape) => (
                    <button key={shape} type="button" className="pet-item" aria-label={PX.SHAPES[shape].n} disabled={sending} onClick={() => answer(shape)}>
                      <PetPicture look={CHECK_LOOKS[shape]} scale={1.5} />
                    </button>
                  ))}
                </div>
                <p role="status">{sending ? 'Mengirim...' : ''}</p>
                {error && <p role="alert" className="pet-error">{error}</p>}
                <button type="button" className="pet-btn" disabled={sending} onClick={() => { setChecking(false); setError(''); }}>
                  Ubah pesan
                </button>
              </section>
            )}
            <form onSubmit={submit} hidden={checking}>
              {/* Honeypot: people never see this field, bots fill it in. */}
              <input ref={website} className="pet-extra" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <h3>Pesan</h3>
              <input
                className="pet-field"
                aria-label="Nama (boleh kosong)"
                placeholder="Nama (boleh kosong)"
                autoComplete="nickname"
                maxLength={NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <textarea
                className="pet-field"
                aria-label="Pesan"
                aria-describedby="pet-message-hint"
                placeholder="Tulis pesanmu..."
                required
                maxLength={MESSAGE_MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <p id="pet-message-hint" className="pet-hint">
                <span>{isLetter(text) ? 'Dibawa pakai amplop' : 'Muncul di bubble'}</span>
                <span>{message.length}/{MESSAGE_MAX}</span>
              </p>
              {error && <p role="alert" className="pet-error">{error}</p>}
              <button type="submit" className="pet-btn pet-send" disabled={!text || sending}>
                Kirim pesan
              </button>
            </form>
          </div>

          <div className="pet-bottom">
            <Shelf title="Baju" items={shelves.clothes} />
            <Shelf title="Aksesoris" items={shelves.extras} />
          </div>
        </div>

        {(['left', 'right'] as const).map((side) => (
          <div key={side} aria-hidden="true" className={`pet-door pet-door-${side}`}>
            <i /><i /><b />
          </div>
        ))}
      </div>
    </dialog>
  );
};
