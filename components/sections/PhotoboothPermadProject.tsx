import React from 'react';
import { Camera, Download, ExternalLink, Image, Sparkles } from 'lucide-react';

const WEBSITE_URL = '#';

export const PhotoboothPermadProject: React.FC = () => {
  return (
    <section id="photobooth-permad" className="h-screen min-h-[600px] flex items-center justify-center px-6 md:px-20 bg-[#201522] border-t border-[#3e3e42] relative overflow-hidden snap-start">
      <div className="absolute top-[-120px] left-[-120px] w-[420px] h-[420px] bg-pink-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-160px] right-[-120px] w-[520px] h-[520px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row gap-12 items-center">
        <div className="w-full md:w-1/3 space-y-6 z-10">
          <div>
            <span className="text-pink-300 font-mono text-sm">02. Project</span>
            <h2 className="text-4xl font-bold text-white mb-2">Photobooth Permad</h2>
            <div className="h-1 w-20 bg-pink-400"></div>
          </div>

          <div className="bg-[#252526] p-6 rounded-lg border-l-4 border-pink-400 shadow-xl">
            <p className="text-gray-300 leading-relaxed text-sm md:text-base">
              Built a browser-based photobooth experience for Permad. The project focuses on quick event usage,
              themed photo framing, and a direct web flow that guests can open from any device.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-xs text-pink-200">
            <span className="bg-[#1e1e1e] border border-pink-900 px-3 py-1 rounded">React.js</span>
            <span className="bg-[#1e1e1e] border border-pink-900 px-3 py-1 rounded">Tailwind</span>
            <span className="bg-[#1e1e1e] border border-pink-900 px-3 py-1 rounded">Responsive UI</span>
          </div>

          <a href={WEBSITE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-white hover:text-pink-300 transition-colors group">
            <span className="border-b border-transparent group-hover:border-pink-300 pb-0.5">Visit Website</span>
            <ExternalLink size={16} />
          </a>
        </div>

        <div className="w-full md:w-2/3 relative group">
          <div className="relative z-20 bg-[#1e1e1e] rounded-lg border border-[#3e3e42] shadow-2xl overflow-hidden transform group-hover:scale-[1.02] transition-transform duration-500">
            <div className="bg-[#2d2d2d] px-4 py-2 flex items-center gap-2 border-b border-[#3e3e42]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
              </div>
              <div className="mx-auto bg-[#1e1e1e] px-3 py-0.5 rounded text-[10px] text-gray-500 flex items-center w-64">
                <Camera size={10} className="mr-2" /> photobooth-permad.app
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-[#211327] via-[#171c2a] to-[#102621]">
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_180px] gap-5">
                <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-pink-200 text-xs font-mono">PERMAD PHOTOBOOTH</p>
                      <h3 className="text-white text-2xl font-bold">Capture Your Moment</h3>
                    </div>
                    <Sparkles size={22} className="text-pink-300" />
                  </div>

                  <div className="aspect-video rounded-lg border border-pink-300/20 bg-black/40 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-4 border-2 border-pink-300/20 rounded-lg"></div>
                    <Camera size={56} className="text-white/30" />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <div className="h-9 w-28 rounded bg-pink-500/70"></div>
                    <div className="h-9 w-24 rounded border border-pink-300/30"></div>
                    <div className="h-9 w-24 rounded border border-cyan-300/30"></div>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Frame', icon: Image },
                    { label: 'Capture', icon: Camera },
                    { label: 'Download', icon: Download },
                  ].map(({ label, icon: Icon }) => (
                    <div key={label} className="rounded-lg border border-white/10 bg-white/5 p-3">
                      <div className="aspect-[3/4] rounded bg-pink-300/10 border border-pink-300/20 flex items-center justify-center mb-2">
                        <Icon size={20} className="text-pink-200/50" />
                      </div>
                      <p className="text-[10px] text-gray-300 font-mono">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-10 -right-5 w-48 z-30 bg-black rounded-[2rem] border-[4px] border-gray-800 shadow-xl overflow-hidden transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700 delay-100 hidden md:block">
            <div className="absolute top-0 w-full h-6 bg-gray-800 flex justify-center z-10"><div className="w-16 h-4 bg-black rounded-b-lg"></div></div>
            <div className="h-80 bg-gradient-to-b from-pink-900/70 to-cyan-900/50 pt-8 px-3">
              <div className="rounded-xl border border-white/20 bg-black/30 aspect-[3/4] flex items-center justify-center">
                <Camera size={34} className="text-white/30" />
              </div>
              <div className="mt-3 h-7 rounded-full bg-pink-400/70"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
