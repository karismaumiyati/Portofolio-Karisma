import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FILE_TABS } from '../../constants';

export const MINIMAP_WIDTH = 76;

interface MinimapProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

interface Block {
  id: string;
  label: string;
  kind: string;
  top: number;
  height: number;
}

interface Glyph {
  x: number;
  y: number;
  w: number;
  color: string;
}

// Dark+ syntax colors per file type, so each section reads like its "file" in the minimap.
const PALETTES: Record<string, string[]> = {
  tsx: ['#569cd6', '#c586c0', '#9cdcfe', '#dcdcaa', '#4ec9b0', '#ce9178', '#d4d4d4', '#808080'],
  js: ['#569cd6', '#c586c0', '#9cdcfe', '#dcdcaa', '#ce9178', '#d4d4d4', '#b5cea8'],
  json: ['#9cdcfe', '#ce9178', '#b5cea8', '#d4d4d4', '#569cd6'],
  css: ['#d7ba7d', '#9cdcfe', '#ce9178', '#b5cea8', '#d4d4d4'],
  md: ['#569cd6', '#d4d4d4', '#d4d4d4', '#ce9178', '#6a9955'],
  sh: ['#4ec9b0', '#569cd6', '#d4d4d4', '#6a9955', '#808080'],
};

const LINE_PITCH = 4; // 2px glyph row + 2px gap, like VS Code's minimap at scale 1
const HEADER = 14; // room for the section label

// Small seeded PRNG so every section always gets the same "code".
const seeded = (text: string) => {
  let a = 0;
  for (let i = 0; i < text.length; i++) a = (Math.imul(31, a) + text.charCodeAt(i)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const buildGlyphs = (block: Block, scale: number, width: number): Glyph[] => {
  const rand = seeded(block.id);
  const palette = PALETTES[block.kind] ?? PALETTES.tsx;
  const top = block.top * scale;
  const bottom = top + block.height * scale - 3;
  const glyphs: Glyph[] = [];
  let indent = 0;
  for (let y = top + HEADER; y + 2 <= bottom; y += LINE_PITCH) {
    if (rand() < 0.12) continue; // blank line
    const r = rand();
    if (r < 0.22 && indent < 4) indent++;
    else if (r < 0.42 && indent > 0) indent--;
    let x = 4 + indent * 4;
    const tokens = 1 + Math.floor(rand() * 4);
    for (let t = 0; t < tokens; t++) {
      const w = 2 + Math.floor(rand() * 11);
      if (x + w > width - 4) break;
      glyphs.push({ x, y, w, color: palette[Math.floor(rand() * palette.length)] });
      x += w + 1 + Math.floor(rand() * 2);
    }
  }
  return glyphs;
};

const labelFor = (id: string) => {
  const tab = FILE_TABS.find((t) => t.id === id);
  if (tab) return { label: tab.name.replace(/\.\w+$/, ''), kind: tab.icon };
  return { label: 'Terminal', kind: 'sh' };
};

/** VS Code style minimap: a code-shaped overview of the page with a draggable viewport slider. */
export const Minimap: React.FC<MinimapProps> = ({ scrollRef, contentRef }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(0);
  const dragRef = useRef<{ offset: number } | null>(null);
  const [layout, setLayout] = useState({ blocks: [] as Block[], scale: 0, height: 0, scrollbar: 0 });

  const syncSlider = useCallback(() => {
    const scroller = scrollRef.current;
    const slider = sliderRef.current;
    if (!scroller || !slider) return;
    slider.style.transform = `translateY(${scroller.scrollTop * scaleRef.current}px)`;
    slider.style.height = `${scroller.clientHeight * scaleRef.current}px`;
  }, [scrollRef]);

  const measure = useCallback(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    const map = mapRef.current;
    if (!scroller || !content || !map) return;
    const height = map.clientHeight;
    const total = content.offsetHeight;
    if (!height || !total) return;
    const origin = content.getBoundingClientRect().top;
    const sections = Array.from(content.querySelectorAll('section[id]')) as HTMLElement[];
    const blocks = sections.map((el) => {
      const rect = el.getBoundingClientRect();
      return { id: el.id, ...labelFor(el.id), top: rect.top - origin, height: rect.height };
    });
    const scale = height / total;
    scaleRef.current = scale;
    setLayout({ blocks, scale, height, scrollbar: scroller.offsetWidth - scroller.clientWidth });
    syncSlider();
  }, [scrollRef, contentRef, syncSlider]);

  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    const map = mapRef.current;
    if (!scroller || !content || !map) return;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncSlider);
    };
    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(content);
    resizeObserver.observe(map);
    // Sections that animate in are measured again once they settle.
    content.addEventListener('animationend', measure);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    measure();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      content.removeEventListener('animationend', measure);
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [scrollRef, contentRef, measure, syncSlider]);

  const glyphs = useMemo(
    () => layout.blocks.flatMap((block) => buildGlyphs(block, layout.scale, MINIMAP_WIDTH)),
    [layout.blocks, layout.scale]
  );

  const scrollToY = (y: number, behavior: ScrollBehavior) => {
    const scroller = scrollRef.current;
    if (scroller && scaleRef.current) scroller.scrollTo({ top: y / scaleRef.current, behavior });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const scroller = scrollRef.current;
    const map = mapRef.current;
    if (!scroller || !map || e.button !== 0) return;
    const y = e.clientY - map.getBoundingClientRect().top;
    const sliderTop = scroller.scrollTop * scaleRef.current;
    const sliderHeight = scroller.clientHeight * scaleRef.current;
    if (y >= sliderTop && y <= sliderTop + sliderHeight) {
      // Grab the slider and drag it.
      dragRef.current = { offset: y - sliderTop };
      map.setPointerCapture(e.pointerId);
      sliderRef.current?.setAttribute('data-active', '');
    } else {
      // Click elsewhere: glide so that point is centered.
      scrollToY(y - sliderHeight / 2, 'smooth');
    }
    e.preventDefault();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const map = mapRef.current;
    if (!dragRef.current || !map) return;
    scrollToY(e.clientY - map.getBoundingClientRect().top - dragRef.current.offset, 'instant');
  };

  const endDrag = () => {
    dragRef.current = null;
    sliderRef.current?.removeAttribute('data-active');
  };

  return (
    <div
      ref={mapRef}
      aria-hidden="true"
      className="hidden xl:block absolute top-0 bottom-0 z-20 overflow-hidden select-none touch-none group/minimap"
      style={{ width: MINIMAP_WIDTH, right: layout.scrollbar }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={(e) => scrollRef.current?.scrollBy({ top: e.deltaY })}
    >
      <svg width={MINIMAP_WIDTH} height={layout.height} className="block">
        {layout.blocks.map((block, i) => {
          const y = block.top * layout.scale;
          return (
            <g key={block.id}>
              {i > 0 && <rect x={0} y={y} width={MINIMAP_WIDTH} height={1} fill="#ffffff" opacity={0.08} />}
              <text x={4} y={y + 10} fontSize={7.5} fontWeight={600} fontFamily="'Fira Code', monospace" fill="#d4d4d4" opacity={0.85}>
                {block.label}
              </text>
            </g>
          );
        })}
        {glyphs.map((g, i) => (
          <rect key={i} x={g.x} y={g.y} width={g.w} height={2} fill={g.color} opacity={0.6} />
        ))}
      </svg>

      {/* Viewport slider (colors from VS Code's minimapSlider.* theme tokens) */}
      <div
        ref={sliderRef}
        className="absolute left-0 top-0 w-full bg-[#79797933] group-hover/minimap:bg-[#64646459] data-[active]:!bg-[#bfbfbf33] transition-colors"
      ></div>
    </div>
  );
};
