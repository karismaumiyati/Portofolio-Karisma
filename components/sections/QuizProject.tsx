import React from 'react';
import { Project } from '../../types';
import { ProjectShowcase } from './ProjectShowcase';

const PROJECT: Project = {
  id: 'quiz',
  number: '03',
  title: 'Sekawan vs Setan',
  description:
    'Built an interactive character quiz for the short film Sekawan vs Setan. Players answer a few questions to find out which character they are, then save or share their result card.',
  techStack: ['HTML', 'Tailwind CSS', 'JavaScript', 'html2canvas'],
  liveUrl: 'https://sekawan-vs-setan.vercel.app',
  displayUrl: 'sekawan-vs-setan.vercel.app',
  preview: {
    desktop: '/projects/sekawan-vs-setan-desktop.webp',
    mobile: '/projects/sekawan-vs-setan-mobile.webp',
  },
};

export const QuizProject: React.FC = () => {
  return (
    <ProjectShowcase
      project={PROJECT}
      background="bg-[#121212]"
      accent={{
        label: 'text-red-400',
        bar: 'bg-red-600',
        cardBorder: 'border-red-600',
        tagText: 'text-red-300',
        tagBorder: 'border-red-900',
        linkHover: 'hover:text-red-400',
        linkUnderline: 'group-hover:border-red-400',
      }}
      decor={<div className="absolute inset-0 bg-gradient-to-br from-black via-red-950/10 to-transparent pointer-events-none"></div>}
    />
  );
};
