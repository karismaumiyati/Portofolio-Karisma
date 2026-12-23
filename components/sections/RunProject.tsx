import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Loader2, Plus, Trash2, ChevronUp, X, SquareTerminal } from 'lucide-react';
import { prefersReducedMotion } from '../../hooks/useInView';

interface RunProjectProps {
  launched: boolean; // projects already open (earlier in this visit)
  runSignal: number; // bumped by App when a project tab is clicked before launch
  onLaunched: () => void;
}

type Phase = 'idle' | 'running' | 'done';

type Step =
  | { kind: 'cmd'; text: string }
  | { kind: 'spin'; text: string; ms: number }
  | { kind: 'progress'; ms: number }
  | { kind: 'out'; ms: number; node: React.ReactNode };

const PACKAGES = ['fiber-sky', 'photobooth-permad', 'sekawan-vs-setan'];
// Warmed up while the fake install runs, so the project previews appear without a blank flash.
const PREVIEWS = ['fibersky', 'photobooth-permad', 'sekawan-vs-setan'].flatMap((name) => [
  `/projects/${name}-desktop.webp`,
  `/projects/${name}-mobile.webp`,
]);

const SPINNER = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const GREEN = 'text-[#4ec9b0]';
const DIM = 'text-gray-500';

const IGNORED_KEYS = new Set([
  'Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape', 'ContextMenu', 'PrintScreen', 'Unidentified',
  ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End',
]);

const Prompt = () => (
  <>
    <span className={GREEN}>karisma@portfolio</span>
    <span className={DIM}>:</span>
    <span className="text-[#569cd6]">~/projects</span>
    <span className={DIM}>$ </span>
  </>
);

const Cursor = () => (
  <span aria-hidden="true" className="inline-block w-[0.55em] h-[1.15em] align-[-0.2em] bg-[#cccccc] motion-safe:animate-blink"></span>
);

const cmdLine = (text: string, typing: boolean) => (
  <>
    <Prompt />
    <span className="text-white">{text}</span>
    {typing && <Cursor />}
  </>
);

const spinLine = (frame: number, text: string) => (
  <span className={DIM}>
    <span className="text-[#569cd6]">{SPINNER[frame % SPINNER.length]}</span> {text}
  </span>
);

const progressLine = (pct: number) => {
  const filled = Math.round(pct / 5);
  return (
    <>
      <span className={DIM}>[</span>
      <span className={GREEN}>{'█'.repeat(filled)}</span>
      <span className="text-gray-700">{'█'.repeat(20 - filled)}</span>
      <span className={DIM}>]</span> {String(pct).padStart(3)}% <span className={DIM}>reify:{PACKAGES[Math.min(PACKAGES.length - 1, Math.floor(pct / 34))]}</span>
    </>
  );
};

const INTRO: React.ReactNode[] = [
  <span className="text-[#6a9955]"># {PACKAGES.length} projects found: {PACKAGES.join(', ')}</span>,
  <span className="text-[#6a9955]"># Press any key, tap here, or click "Run Project" to install &amp; launch them.</span>,
];

const STEPS: Step[] = [
  { kind: 'cmd', text: 'npm install' },
  { kind: 'spin', text: 'idealTree: resolving dependencies', ms: 500 },
  { kind: 'progress', ms: 900 },
  { kind: 'out', ms: 150, node: 'added 248 packages, and audited 249 packages in 2s' },
  { kind: 'out', ms: 100, node: <>found <span className={`${GREEN} font-bold`}>0</span> vulnerabilities</> },
  { kind: 'cmd', text: 'npm run dev' },
  { kind: 'out', ms: 100, node: '' },
  { kind: 'out', ms: 50, node: <span className={DIM}>&gt; karisma-portfolio@1.0.0 dev</span> },
  { kind: 'out', ms: 50, node: <span className={DIM}>&gt; vite</span> },
  { kind: 'out', ms: 250, node: '' },
  {
    kind: 'out', ms: 0, node: (
      <>  <span className={`${GREEN} font-bold`}>VITE</span> <span className={GREEN}>v6.2.0</span>  <span className={DIM}>ready in</span> <span className="text-white font-bold">412</span> <span className={DIM}>ms</span></>
    ),
  },
  { kind: 'out', ms: 80, node: '' },
  { kind: 'out', ms: 80, node: <>  <span className={GREEN}>➜</span>  <span className="text-white font-bold">Local</span>:   <span className="text-[#4fc1ff]">http://localhost:5173/</span></> },
  ...PACKAGES.map((name): Step => ({
    kind: 'out', ms: 150, node: <>  <span className={GREEN}>✓</span> {name.padEnd(19)}<span className={DIM}>ready</span></>,
  })),
  { kind: 'out', ms: 150, node: <span className={DIM}>  ➜  press h + enter to show help</span> },
];

// What the terminal shows once everything has run (used when the projects were opened earlier in the visit).
const FINAL_LINES: React.ReactNode[] = [
  ...INTRO,
  ...STEPS.flatMap((step): React.ReactNode[] => {
    if (step.kind === 'cmd') return [cmdLine(step.text, false)];
    if (step.kind === 'progress') return [progressLine(100)];
    if (step.kind === 'out') return [step.node];
    return [];
  }),
];

const TABS = ['Problems', 'Output', 'Debug Console', 'Terminal', 'Ports'];

export const RunProject: React.FC<RunProjectProps> = ({ launched, runSignal, onLaunched }) => {
  const [phase, setPhase] = useState<Phase>(launched ? 'done' : 'idle');
  const [lines, setLines] = useState<React.ReactNode[]>(launched ? FINAL_LINES : INTRO);
  const [entered, setEntered] = useState(launched || prefersReducedMotion());
  const phaseRef = useRef<Phase>(phase);
  const alive = useRef(true);
  const visible = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Panel slides up the first time it is seen; `visible` gates the "press any key" shortcut.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keep the newest line in view inside the terminal only (never scrolls the page).
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines]);

  const run = useCallback(async (quick = false) => {
    if (phaseRef.current !== 'idle') return;
    phaseRef.current = 'running';
    setPhase('running');
    PREVIEWS.forEach((src) => {
      new Image().src = src;
    });

    const fast = prefersReducedMotion();
    // Runs started from a project tab play at double speed: the visitor is on their way to a project.
    const pace = quick ? 0.5 : 1;
    const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, fast ? Math.min(ms, 20) : ms * pace));
    const push = (node: React.ReactNode) => setLines((ls) => [...ls, node]);
    const replaceLast = (node: React.ReactNode) => setLines((ls) => [...ls.slice(0, -1), node]);
    const removeLast = () => setLines((ls) => ls.slice(0, -1));

    for (const step of STEPS) {
      if (!alive.current) return;
      if (step.kind === 'cmd') {
        push(cmdLine('', true));
        await sleep(200);
        for (let i = 1; i <= step.text.length; i++) {
          replaceLast(cmdLine(step.text.slice(0, i), true));
          await sleep(25 + Math.random() * 25);
        }
        await sleep(250);
        replaceLast(cmdLine(step.text, false));
      } else if (step.kind === 'spin') {
        push(spinLine(0, step.text));
        const frames = Math.round(step.ms / 80);
        for (let f = 1; f <= frames; f++) {
          await sleep(80);
          replaceLast(spinLine(f, step.text));
        }
        removeLast();
      } else if (step.kind === 'progress') {
        push(progressLine(0));
        const ticks = 25;
        for (let k = 1; k <= ticks; k++) {
          await sleep(step.ms / ticks);
          replaceLast(progressLine(Math.round((k * 100) / ticks)));
        }
      } else {
        await sleep(step.ms);
        push(step.node);
      }
    }

    await sleep(400);
    if (!alive.current) return;
    phaseRef.current = 'done';
    setPhase('done');
    onLaunched();
  }, [onLaunched]);

  // A project tab was clicked before the projects were launched.
  useEffect(() => {
    if (runSignal > 0) run(true);
  }, [runSignal, run]);

  // "Press any key" while the terminal is on screen.
  useEffect(() => {
    if (phase !== 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!visible.current || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (IGNORED_KEYS.has(e.key) || /^F\d+$/.test(e.key)) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      run();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, run]);

  return (
    <section ref={sectionRef} id="run-projects" className="px-6 md:px-12 xl:px-20 pt-4 pb-20 bg-vscode-bg snap-start">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <span className="font-mono text-sm text-vscode-comment">// build &amp; launch my projects</span>
            <h2 className="text-3xl font-bold text-white mt-1">Run Project</h2>
          </div>
          <button
            type="button"
            onClick={() => run()}
            disabled={phase !== 'idle'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-vscode-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e1e1e] ${
              phase === 'idle'
                ? 'bg-[#0e639c] hover:bg-[#1177bb] text-white'
                : phase === 'running'
                  ? 'bg-[#0e639c]/70 text-white cursor-wait'
                  : 'bg-[#2d2d2d] text-[#cccccc] cursor-default'
            }`}
          >
            {phase === 'idle' && (<><Play size={14} className="fill-[#89d185] text-[#89d185]" /> Run Project</>)}
            {phase === 'running' && (<><Loader2 size={14} className="animate-spin" /> Running…</>)}
            {phase === 'done' && (<><span className="w-2 h-2 rounded-full bg-[#89d185]"></span> Live on :5173</>)}
          </button>
        </div>

        {/* VS Code style terminal panel */}
        <div
          className={`bg-[#1e1e1e] border border-[#3e3e42] rounded-md shadow-2xl overflow-hidden transition-all duration-700 ease-out motion-reduce:transition-none ${
            entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="flex items-center justify-between h-9 px-3 bg-[#252526] border-b border-[#3e3e42] select-none" aria-hidden="true">
            <div className="flex items-center gap-4 text-[11px] uppercase tracking-wide">
              {TABS.map((tab) => (
                <span
                  key={tab}
                  className={`flex items-center py-2 ${
                    tab === 'Terminal' ? 'text-white border-b border-white' : 'text-gray-500'
                  } ${tab === 'Terminal' || tab === 'Ports' ? '' : 'hidden md:flex'}`}
                >
                  {tab}
                  {tab === 'Ports' && phase === 'done' && (
                    <span className="ml-1.5 min-w-[16px] h-4 px-1 rounded-full bg-vscode-accent text-white text-[10px] leading-4 text-center normal-case">1</span>
                  )}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <span className="hidden sm:flex items-center gap-1 text-[11px]">
                <SquareTerminal size={13} /> bash
              </span>
              <Plus size={14} className="hidden sm:block" />
              <Trash2 size={13} className="hidden sm:block" />
              <ChevronUp size={14} />
              <X size={14} />
            </div>
          </div>

          <div
            ref={bodyRef}
            tabIndex={0}
            aria-label="Terminal: press any key to install and launch the projects"
            onClick={phase === 'idle' ? () => run() : undefined}
            className={`h-72 md:h-80 overflow-y-auto p-4 font-mono text-[12px] md:text-[13px] leading-6 text-[#cccccc] whitespace-pre-wrap break-words outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-vscode-accent ${
              phase === 'idle' ? 'cursor-pointer' : ''
            }`}
          >
            {lines.map((line, i) => (
              <div key={i} className="min-h-[1.5rem]">{line}</div>
            ))}
            {phase === 'idle' && (
              <div>
                <Prompt />
                <Cursor />
              </div>
            )}
            {phase === 'done' && (
              <div>
                <Cursor />
              </div>
            )}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {phase === 'running' ? 'Installing and launching the projects…' : phase === 'done' ? 'Projects launched. They are now open below.' : ''}
        </p>
      </div>
    </section>
  );
};
