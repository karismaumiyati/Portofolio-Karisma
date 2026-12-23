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
    <div className="bg-[#252526] p-4 rounded border border-[#3e3e42] flex flex-col hover:border-vscode-accent transition-colors">
        <div className="flex items-center mb-3">
            <div className="p-2 bg-[#1e1e1e] rounded mr-3 text-vscode-accent">
                <Icon size={20} />
            </div>
            <h3 className="font-semibold text-vscode-text text-sm">{name}</h3>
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

// Each line of the `aboutMe` object slides in after the previous one, like code being written.
const lineClass = (shown: boolean) =>
  `transition-all duration-500 ease-out motion-reduce:transition-none ${shown ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3'}`;
const lineDelay = (i: number) => ({ transitionDelay: `${i * 160}ms` });

export const About: React.FC = () => {
  const [textRef, textShown] = useInView<HTMLDivElement>(0.3);
  const [skillsRef, skillsShown] = useInView<HTMLDivElement>(0.4);

  return (
    <section id="about" className="min-h-screen py-16 flex items-center justify-center px-6 md:px-20 bg-vscode-bg snap-start">
        <div className="w-full max-w-6xl flex flex-col md:flex-row items-center gap-12">
            {/* ID Card Style Photo */}
            <div className="flex-shrink-0">
                <div className="relative w-64 h-96 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-300">
                    {/* Lanyard Hole */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#1e1e1e] border border-gray-700 rounded-full z-20"></div>
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-1 h-12 bg-blue-500/50 z-10"></div>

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

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4" ref={skillsRef}>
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
