// The dressing room behind the pet, painted pixel by pixel. Kept at 4 screen px per room px on desktop.
export const ROOM_W = 132;
export const ROOM_H = 66;
const FLOOR = 47;

const HEART = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];

export function paintRoom(ctx: CanvasRenderingContext2D) {
  const r = (c: string, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const heart = (c: string, x: number, y: number, k: number) =>
    HEART.forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && r(c, x + i * k, y + j * k, k, k)));

  // wall, ceiling trim, baseboard, floor
  r('#f6a9c9', 0, 0, ROOM_W, FLOOR);
  for (let y = 6; y < FLOOR - 3; y += 6) for (let x = (y / 6) % 2 ? 3 : 7; x < ROOM_W; x += 8) r('#f9bfd7', x, y);
  r('#9fd3ee', 0, 0, ROOM_W, 4);
  for (const [x, w] of [[8, 14], [40, 9], [66, 18], [104, 12]]) {
    r('#ffffff', x, 1, w, 2);
    r('#ffffff', x + 2, 0, w - 5, 1);
  }
  r('#e07fab', 0, 4, ROOM_W, 1);
  r('#fbe3ee', 0, FLOOR - 3, ROOM_W, 3);
  r('#d987ae', 0, FLOOR - 1, ROOM_W, 1);
  r('#fad3e3', 0, FLOOR, ROOM_W, ROOM_H - FLOOR);
  for (let y = FLOOR + 5; y < ROOM_H; y += 6) r('#f3bdd4', 0, y, ROOM_W, 1);

  // vanity with a heart mirror
  heart('#c9628f', 5, 9, 2);
  HEART.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '#') r((i + j) % 7 < 2 ? '#f2fbff' : '#c4e6f4', 6 + i * 2 - (i > 4 ? 1 : 0), 10 + Math.floor(j * 1.7), 1 + (i % 8 ? 1 : 0), 2);
    })
  );
  r('#c9628f', 3, 28, 24, 1);
  r('#fbe3ee', 3, 29, 24, 3);
  r('#ee8fb8', 4, 32, 22, 9);
  r('#c9628f', 14, 32, 1, 9);
  r('#ffd35c', 9, 36, 2, 1);
  r('#ffd35c', 18, 36, 2, 1);
  r('#c9628f', 4, 41, 2, 9);
  r('#c9628f', 24, 41, 2, 9);
  r('#7b5fd0', 20, 24, 2, 4);
  r('#ffd35c', 20, 23, 2, 1);
  r('#e2504c', 23, 25, 1, 3);

  // open closet: shelves and a rail of clothes
  r('#8a5a3b', 88, 7, 42, 41);
  r('#e9cfa2', 89, 8, 40, 40);
  r('#c79f6c', 91, 10, 36, 36);
  r('#e9cfa2', 91, 18, 36, 2);
  r('#e9cfa2', 91, 38, 36, 2);
  const folded = ['#7b5fd0', '#e5679f', '#5ab4f0', '#ffd35c', '#5dbb63'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) r(folded[(i * 2 + j) % 5], 93 + i * 9, 12 + j * 2, 6, 2);
  r('#8a5a3b', 91, 22, 36, 1);
  const hung = ['#e2504c', '#f7f4ec', '#4c8df0', '#e5679f', '#ffc933', '#5b47a8', '#2fa866', '#f7a8cb'];
  hung.forEach((c, i) => {
    const x = 92 + i * 4 + (i > 3 ? 2 : 0);
    r('#6b4a35', x + 1, 22, 1, 2);
    r(c, x, 24, 3, 9 + (i % 3) * 2);
    r('#00000022', x + 2, 24, 1, 9 + (i % 3) * 2);
  });
  for (const [x, c] of [[94, '#e2504c'], [104, '#4a4656'], [114, '#4c8df0']] as [number, string][]) {
    r(c, x, 43, 3, 3);
    r(c, x + 3, 44, 2, 2);
    r('#fff6e3', x, 45, 5, 1);
  }

  // zebra rug
  const cx = 60;
  const cy = 59;
  for (let y = -6; y <= 6; y++)
    for (let x = -34; x <= 34; x++) {
      const d = (x / 34) ** 2 + (y / 6) ** 2;
      if (d > 1) continue;
      const stripe = Math.sin(x * 0.75 + Math.sin(y * 0.9 + x * 0.12) * 1.8) > 0.35;
      r(d > 0.86 ? '#c03e78' : stripe ? '#3a2435' : '#f46fa8', cx + x, cy + y);
    }
}
