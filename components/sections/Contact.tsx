import React, { useEffect, useState } from 'react';
import { Github, Linkedin, Instagram, Mail, Code2 } from 'lucide-react';
import { prefersReducedMotion, useInView } from '../../hooks/useInView';

const HEADING = "Let's Build Together";

// Zero net width (3px bar, 2px gap, -5px margin) so the centered heading never shifts while typing.
const Caret = () => (
  <span aria-hidden="true" className="inline-block w-[3px] h-[1em] ml-[2px] -mr-[5px] align-[-0.12em] bg-vscode-accent motion-safe:animate-blink"></span>
);

export const Contact: React.FC = () => {
  const [headingRef, headingShown] = useInView<HTMLHeadingElement>(0.6);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (!headingShown) return;
    if (prefersReducedMotion()) {
      setTyped(HEADING.length);
      return;
    }
    let count = 0;
    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        count += 1;
        setTyped(count);
        if (count >= HEADING.length) window.clearInterval(interval);
      }, 65);
    }, 250);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [headingShown]);

  return (
    <section id="contact" className="h-screen min-h-[500px] flex flex-col items-center justify-center bg-gradient-to-b from-[#1e1e1e] to-black text-center border-t border-[#3e3e42] relative overflow-hidden snap-start">
       {/* Background Glow */}
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>

       <div className="z-10 bg-[#252526]/30 backdrop-blur-md p-10 rounded-2xl border border-white/5 shadow-2xl flex flex-col items-center max-w-2xl mx-4">
            <div className="mb-6 p-4 bg-black rounded-full border border-gray-800 shadow-lg animate-float">
                <Code2 size={48} className="text-blue-500" />
            </div>

            {/* Typed in when it scrolls into view; untyped letters stay in place (transparent) so the layout is fixed. */}
            <h2 ref={headingRef} aria-label={HEADING} className="text-3xl md:text-5xl font-bold text-white mb-4">
                <span aria-hidden="true">
                    {typed === 0 && <Caret />}
                    {HEADING.split('').map((char, i) => (
                        <React.Fragment key={i}>
                            <span className={i < typed ? '' : 'opacity-0'}>{char}</span>
                            {i === typed - 1 && <Caret />}
                        </React.Fragment>
                    ))}
                </span>
            </h2>
            <p className="text-gray-400 mb-8 max-w-md">
                Open for collaborations, freelance projects, or just a tech talk.
            </p>

            <div className="flex space-x-8 mb-8">
                <a href="https://github.com" target="_blank" rel="noreferrer" className="group flex flex-col items-center gap-2">
                    <div className="p-4 bg-[#2d2d2d] rounded-full text-white group-hover:bg-vscode-accent transition-all duration-300 transform group-hover:scale-110 shadow-lg">
                        <Github size={24} />
                    </div>
                    <span className="text-[10px] text-gray-500 group-hover:text-white uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">GitHub</span>
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="group flex flex-col items-center gap-2">
                    <div className="p-4 bg-[#2d2d2d] rounded-full text-white group-hover:bg-[#0077b5] transition-all duration-300 transform group-hover:scale-110 shadow-lg">
                        <Linkedin size={24} />
                    </div>
                     <span className="text-[10px] text-gray-500 group-hover:text-white uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">LinkedIn</span>
                </a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="group flex flex-col items-center gap-2">
                    <div className="p-4 bg-[#2d2d2d] rounded-full text-white group-hover:bg-gradient-to-tr group-hover:from-yellow-400 group-hover:via-red-500 group-hover:to-purple-500 transition-all duration-300 transform group-hover:scale-110 shadow-lg">
                        <Instagram size={24} />
                    </div>
                     <span className="text-[10px] text-gray-500 group-hover:text-white uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">Instagram</span>
                </a>
            </div>

            <a href="mailto:karisma@example.com" className="group relative overflow-hidden px-8 py-3 rounded-full bg-white text-black font-bold hover:bg-gray-200 transition-colors flex items-center gap-2">
                {/* Shine that sweeps across on hover */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#9cdcfe]/70 to-transparent opacity-0 group-hover:opacity-100 group-hover:translate-x-[300%] transition-transform duration-[900ms] ease-in-out motion-reduce:hidden"></span>
                <Mail size={18} className="relative" />
                <span className="relative">Send Me an Email</span>
            </a>
       </div>

       <footer className="absolute bottom-6 text-[10px] text-gray-600 font-mono">
           &copy; 2025 KARISMA UMIYATI. <span className="text-vscode-accent">Visual Studio Code Portfolio Theme</span>
       </footer>
    </section>
  );
};
