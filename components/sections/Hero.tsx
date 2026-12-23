import React, { useEffect, useState } from 'react';

// Highlight in a single pass: chaining replaces made the string rule re-match the
// class="..." attributes added by earlier rules, which then showed up as text.
const TOKEN = /(\/\*\*[\s\S]*?\*\/)|("[^"\n]*")|\b(const|new|return)\b|\b(Developer)\b/g;
const highlight = (src: string) =>
  src.replace(TOKEN, (match, comment, str, keyword) => {
    const cls = comment ? 'text-green-600 font-bold' : str ? 'text-orange-300' : keyword ? 'text-purple-400' : 'text-yellow-300';
    return `<span class="${cls}">${match}</span>`;
  });

export const Hero: React.FC<{ ready: boolean }> = ({ ready }) => {
  const [code, setCode] = useState('');
  const fullCode = `/**
 * CREATIVE PORTFOLIO
 * KARISMA UMIYATI
 */

const Developer = {
  name: "Karisma Umiyati",
  role: "Anak magang pemula",
  skills: ["Web", "UI/UX", "Seru-seruan"],
  status: "Ready to Create"
};

Developer.init();`;

  // Start typing once the splash screen has gone.
  useEffect(() => {
    if (!ready) return;
    let i = 0;
    const interval = setInterval(() => {
      setCode(fullCode.slice(0, i));
      i++;
      if (i > fullCode.length) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, [ready]);

  return (
    <section id="hero" className="h-screen min-h-[600px] flex items-center justify-center relative overflow-hidden bg-vscode-bg p-8 snap-start">
      {/* Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <div className="z-10 flex flex-col items-center justify-center w-full [perspective:1400px]">

        {/* Laptop Illustration (the lid swings open once the page is ready) */}
        <div className={`relative w-full max-w-[550px] aspect-[16/10] bg-gray-900 rounded-t-xl border-[2px] border-gray-700 shadow-2xl flex items-center justify-center overflow-hidden mb-2 group perspective-1000 transform transition-transform duration-700 hover:scale-[1.02] origin-bottom ${ready ? 'motion-safe:animate-lid-open' : 'motion-safe:opacity-0'}`}>
            {/* Screen Content */}
            <div className="absolute inset-[8px] bg-[#1e1e1e] rounded flex flex-col items-center justify-center overflow-hidden">
                 {/* Scanline */}
                 <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-white/[0.07] to-transparent motion-safe:animate-scan motion-reduce:hidden pointer-events-none z-20"></div>
                 
                 {/* Editor UI */}
                 <div className="absolute top-0 left-0 w-full h-5 bg-[#2d2d2d] flex items-center px-2 space-x-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                 </div>

                 <div className="text-left p-6 w-full h-full pt-10 font-mono text-sm sm:text-base leading-relaxed z-10">
                     <div className="text-blue-400">
                        <pre className="whitespace-pre-wrap">
                            <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
                             <span className="motion-safe:animate-blink">|</span>
                        </pre>
                     </div>
                 </div>
            </div>
            {/* Camera dot */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-gray-600 rounded-full flex items-center justify-center">
                <div className="w-0.5 h-0.5 bg-blue-400 rounded-full animate-pulse"></div>
            </div>
        </div>

        {/* Laptop Base */}
        <div className="w-[650px] h-4 bg-gray-800 rounded-b-xl shadow-xl relative mb-8 flex justify-center border-t border-gray-900">
            <div className="w-24 h-1.5 bg-gray-700 rounded-b-md"></div>
            {/* Reflection */}
            <div className="absolute top-5 w-full h-12 bg-gradient-to-b from-blue-500/10 to-transparent blur-2xl rounded-[50%]"></div>
        </div>
      </div>
    </section>
  );
};
