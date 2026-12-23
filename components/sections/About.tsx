import React, { useEffect, useState } from 'react';
import { Code, Camera, Video, Terminal, PenTool, Layout } from 'lucide-react';
import { prefersReducedMotion, useInView } from '../../hooks/useInView';

const BAR_MS = 1100;
const STAGGER_MS = 120;

// Counts from 0 up to `target` once `active` turns true.
const useCountUp = (target: number, active: boolean, delay: number) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, Math.max(0, (now - start - delay) / BAR_MS));
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3)))); // easeOutCubic, matches the bar
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target, delay]);

  return value;
};

const SkillCard = ({ name, icon: Icon, level, index, active }: { name: string, icon: any, level: number, index: number, active: boolean }) => {
    const delay = index * STAGGER_MS;
    const shown = useCountUp(level, active, delay);
    return (
    <div className="bg-[#252526] p-4 rounded border border-[#3e3e42] flex flex-col min-w-0 hover:border-vscode-accent transition-colors">
        {/* On phones the icon sits above the name so long names like "Photography" stay inside the card */}
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-0 mb-3">
            <div className="p-2 bg-[#1e1e1e] rounded sm:mr-3 text-vscode-accent shrink-0">
                <Icon size={20} />
            </div>
            <h3 className="font-semibold text-vscode-text text-sm leading-snug min-w-0">{name}</h3>
        </div>
        <div className="w-full bg-[#1e1e1e] h-1.5 rounded-full overflow-hidden mt-auto">
            <div
                className="bg-vscode-accent h-full rounded-full transition-[width] ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none"
                style={{ width: active ? `${level}%` : '0%', transitionDuration: `${BAR_MS}ms`, transitionDelay: `${delay}ms` }}
            ></div>
        </div>
        <span className="text-right text-[10px] text-gray-500 mt-1 tabular-nums">{shown}%</span>
    </div>
    );
};

// Lanyard strap (fades out at the top so it reads as hanging from above) and a metal clip whose
// hook ends inside the card's slot (the card is pulled up under it with -mt-3).
const Lanyard = () => (
  <div aria-hidden="true" className="flex flex-col items-center">
    <div className="relative w-6 h-24 flex items-end justify-center overflow-hidden border-x border-white/10 bg-gradient-to-r from-[#005a9e] via-[#1a8ad4] to-[#005a9e] [mask-image:linear-gradient(to_bottom,transparent,#000_55%)]">
      <span className="mb-1.5 font-mono text-[7px] font-bold tracking-[0.3em] text-white/75 [writing-mode:vertical-rl] rotate-180">KARISMA</span>
    </div>
    <svg width="28" height="38" viewBox="0 0 28 38" className="relative z-10 -mt-px drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
      <defs>
        <linearGradient id="lanyard-metal" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6b7280" />
          <stop offset="0.5" stopColor="#e5e7eb" />
          <stop offset="1" stopColor="#9ca3af" />
        </linearGradient>
      </defs>
      {/* crimp holding the strap end */}
      <rect x="2" y="0" width="24" height="8" rx="2" fill="url(#lanyard-metal)" />
      {/* swivel */}
      <rect x="12" y="8" width="4" height="5" rx="1" fill="url(#lanyard-metal)" />
      <circle cx="14" cy="16" r="3" fill="none" stroke="url(#lanyard-metal)" strokeWidth="2" />
      {/* hook */}
      <path d="M14 19 C 8 21, 7 30, 10 34 C 12 37, 16 37, 18 34 C 21 30, 20 22, 14 19 Z" fill="none" stroke="url(#lanyard-metal)" strokeWidth="2.5" />
      <path d="M17.6 23.5 L 19.3 31" stroke="#f3f4f6" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  </div>
);

// Each line of the `aboutMe` object slides in after the previous one, like code being written.
const lineClass = (shown: boolean) =>
  `transition-all duration-500 ease-out motion-reduce:transition-none ${shown ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3'}`;
const lineDelay = (i: number) => ({ transitionDelay: `${i * 160}ms` });

export const About: React.FC = () => {
  const [textRef, textShown] = useInView<HTMLDivElement>(0.3);
  const [skillsRef, skillsShown] = useInView<HTMLDivElement>(0.4);

  return (
    <section id="about" className="min-h-screen py-16 flex items-center justify-center px-6 md:px-20 bg-vscode-bg snap-start">
        {/* Side by side only from xl: below that the editor sidebar leaves too little width, so it stacks (same as the project sections). */}
        <div className="w-full max-w-6xl flex flex-col xl:flex-row items-center gap-12">
            {/* ID card on a lanyard: strap, clip and card sway together from the top of the strap */}
            <div className="flex-shrink-0">
              <div className="flex flex-col items-center origin-top motion-safe:animate-sway hover:[animation-play-state:paused]">
                <Lanyard />
                <div className="relative -mt-3 w-64 h-96 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4 shadow-2xl">
                    {/* Slot the clip hooks through */}
                    <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-2 rounded-full bg-[#141414] border border-white/10"></div>

                    <div className="w-full h-full bg-[#1e1e1e] rounded-lg overflow-hidden flex flex-col">
                        {/* Photo area */}
                        <div className="h-2/3 w-full bg-gray-800 relative overflow-hidden group">
                            <img src="/about/profile.webp" alt="Karisma Umiyati" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute bottom-0 left-0 w-full bg-blue-600/80 text-white text-xs py-1 text-center font-bold tracking-widest">
                                DEVELOPER
                            </div>
                        </div>
                        {/* Info Area */}
                        <div className="p-4 flex flex-col justify-center items-center text-center h-1/3">
                            <h2 className="text-xl font-bold text-white mb-1">Karisma Umiyati</h2>
                            <p className="text-xs text-gray-400 mb-2">ID: 1029384756</p>
                            <div className="flex space-x-2">
                                <div className="w-8 h-2 bg-gray-700 rounded"></div>
                                <div className="w-8 h-2 bg-gray-700 rounded"></div>
                            </div>
                        </div>
                    </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 w-full">
                <div className="mb-8" ref={textRef}>
                    <h2 className={`text-3xl font-bold text-white mb-4 ${lineClass(textShown)}`} style={lineDelay(0)}><span className="text-vscode-accent">const</span> aboutMe <span className="text-vscode-accent">=</span> <span className="text-[#ce9178]">{'{'}</span></h2>
                    <div className="text-gray-400 text-sm md:text-base leading-relaxed pl-4 border-l-2 border-[#3e3e42] space-y-3">
                        <p className={lineClass(textShown)} style={lineDelay(1)}>
                            I'm an Internet Engineering student at Universitas Gadjah Mada who enjoys exploring technology and bringing ideas to life.
                            I'm especially interested in web development, networking, and how digital solutions can make everyday things work better.
                        </p>
                        <p className={lineClass(textShown)} style={lineDelay(2)}>
                            Beyond the technical side, I enjoy getting involved in events and creative projects. Whether it's building websites,
                            experimenting with code, working with people, or documenting moments, I like trying different things and learning along the way.
                        </p>
                        <p className={lineClass(textShown)} style={lineDelay(3)}>Still learning, still exploring, and always curious about what's next.</p>
                    </div>
                    <h2 className={`text-3xl font-bold text-white mt-4 ${lineClass(textShown)}`} style={lineDelay(4)}><span className="text-[#ce9178]">{'}'}</span>;</h2>
                </div>

                {/* 2 columns on phones; from sm, as many columns as fit at >=180px so cards never get squeezed */}
                <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4" ref={skillsRef}>
                    <SkillCard name="Web Development" icon={Code} level={90} index={0} active={skillsShown} />
                    <SkillCard name="UI/UX Design" icon={Layout} level={85} index={1} active={skillsShown} />
                    <SkillCard name="Python Basic" icon={Terminal} level={75} index={2} active={skillsShown} />
                    <SkillCard name="Photography" icon={Camera} level={95} index={3} active={skillsShown} />
                    <SkillCard name="Content Creation" icon={Video} level={80} index={4} active={skillsShown} />
                    <SkillCard name="Event Doc" icon={PenTool} level={88} index={5} active={skillsShown} />
                </div>
            </div>
        </div>
    </section>
  );
};
