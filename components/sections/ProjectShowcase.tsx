import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { Project } from '../../types';
import { ScrollPreview } from '../ui/ScrollPreview';

// Full Tailwind class names per project color, so the CDN compiler picks them up as written.
export interface ProjectAccent {
  label: string;
  bar: string;
  cardBorder: string;
  tagText: string;
  tagBorder: string;
  linkHover: string;
  linkUnderline: string;
}

interface ProjectShowcaseProps {
  project: Project;
  accent: ProjectAccent;
  background: string; // section background class
  decor?: React.ReactNode; // glow / gradient layers behind the content
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({ project, accent, background, decor }) => {
  return (
    // Two columns only from xl: below that the editor sidebar leaves too little width, so content stacks.
    <section id={project.id} className={`min-h-screen flex items-center justify-center px-6 md:px-12 xl:px-20 py-16 border-t border-[#3e3e42] relative overflow-hidden snap-start ${background}`}>
      {decor}

      <div className="w-full max-w-7xl mx-auto flex flex-col xl:flex-row gap-12 items-center">
        {/* Text Side */}
        <div className="w-full xl:w-1/3 space-y-6 z-10">
          <div>
            <span className={`${accent.label} font-mono text-sm`}>{project.number}. Project</span>
            <h2 className="text-4xl font-bold text-white mb-2">{project.title}</h2>
            <div className={`h-1 w-20 ${accent.bar}`}></div>
          </div>

          <div className={`bg-[#252526] p-6 rounded-lg border-l-4 ${accent.cardBorder} shadow-xl`}>
            <p className="text-gray-300 leading-relaxed text-sm md:text-base">{project.description}</p>
          </div>

          <div className={`flex flex-wrap gap-2 font-mono text-xs ${accent.tagText}`}>
            {project.techStack.map((tech) => (
              <span key={tech} className={`bg-[#1e1e1e] border ${accent.tagBorder} px-3 py-1 rounded`}>{tech}</span>
            ))}
          </div>

          <a href={project.liveUrl} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 text-white ${accent.linkHover} transition-colors group`}>
            <span className={`border-b border-transparent ${accent.linkUnderline} pb-0.5`}>Visit Website</span>
            <ExternalLink size={16} />
          </a>
        </div>

        {/* Visual Side - live previews (hover to scroll, click to open) */}
        <div className="w-full xl:w-2/3 relative group">
          {/* Main Desktop View */}
          <div className="relative z-20 bg-[#1e1e1e] rounded-lg border border-[#3e3e42] shadow-2xl overflow-hidden transform group-hover:scale-[1.02] transition-transform duration-500">
            <div className="bg-[#2d2d2d] px-4 py-2 flex items-center gap-2 border-b border-[#3e3e42]">
              <div className="flex gap-1.5 shrink-0">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
              </div>
              <div className="mx-auto bg-[#1e1e1e] px-3 py-0.5 rounded text-[10px] text-gray-500 flex items-center w-64 min-w-0">
                <Globe size={10} className="mr-2 shrink-0" />
                <span className="truncate">{project.displayUrl}</span>
              </div>
            </div>
            <ScrollPreview
              src={project.preview.desktop}
              alt={`${project.title} website preview`}
              href={project.liveUrl}
              label={project.title}
              className="aspect-[16/10]"
            />
          </div>

          {/* Floating Mobile View */}
          <div className="absolute -bottom-10 -right-5 w-48 z-30 bg-black rounded-[2rem] border-[4px] border-gray-800 shadow-xl overflow-hidden transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700 delay-100 hidden lg:block">
            <div className="absolute top-0 w-full h-6 bg-gray-800 flex justify-center z-10 pointer-events-none"><div className="w-16 h-4 bg-black rounded-b-lg"></div></div>
            <ScrollPreview
              src={project.preview.mobile}
              alt={`${project.title} mobile preview`}
              href={project.liveUrl}
              label={project.title}
              className="h-96"
              showHint={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
