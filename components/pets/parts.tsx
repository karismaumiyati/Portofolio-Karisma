import React, { useEffect, useRef } from 'react';
import type { PetLook } from '../../lib/petMessage';
import { PX, petBitmap } from './sprites';

/** Small icons drawn on a grid: '#' is a pixel. */
export const PixelIcon: React.FC<{ rows: string[]; size?: number; className?: string }> = ({ rows, size = 2, className }) => (
  <svg
    aria-hidden="true"
    className={className}
    width={rows[0].length * size}
    height={rows.length * size}
    viewBox={`0 0 ${rows[0].length} ${rows.length}`}
    shapeRendering="crispEdges"
    fill="currentColor"
  >
    {rows.flatMap((row, y) => [...row].map((ch, x) => ch === '#' && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />))}
  </svg>
);

export const ICONS = {
  left: ['...#', '..##', '.###', '####', '.###', '..##', '...#'],
  right: ['#...', '##..', '###.', '####', '###.', '##..', '#...'],
  close: ['#...#', '##.##', '.###.', '##.##', '#...#'],
};

/** Speech bubble with stepped pixel corners and a pixel tail. */
export const Bubble: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={`pet-bubble ${className}`}>
    <span className="pet-bubble-text">{children}</span>
    <svg className="pet-bubble-tail" aria-hidden="true" width="14" height="8" viewBox="0 0 7 4" shapeRendering="crispEdges">
      <path d="M0 0h7v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z" fill="#3a2435" />
      <path d="M1 0h5v1h-1v1h-1v1h-1v-1h-1v-1h-1z" fill="#fff9ec" />
    </svg>
  </span>
);

/** A still picture of a pet. */
export const PetPicture: React.FC<{ look: PetLook; scale?: number }> = ({ look, scale = 2 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, PX.W, PX.H);
    ctx.drawImage(petBitmap(look).canvas, 0, 0);
  }, [look]);
  return (
    <canvas ref={ref} aria-hidden="true" width={PX.W} height={PX.H} className="pet-pixels" style={{ width: PX.W * scale, height: PX.H * scale }} />
  );
};
