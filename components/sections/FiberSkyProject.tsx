import React from 'react';
import { Project } from '../../types';
import { ProjectShowcase } from './ProjectShowcase';

const PROJECT: Project = {
  id: 'fiber-sky',
  number: '01',
  title: 'Fiber Sky Indonesia',
  description:
    "Developed the website for Fiber Sky Indonesia, an internet service provider, using WordPress and Elementor. It introduces the company's services, showcases its internet packages, and makes key information easy for potential customers to find.",
  techStack: ['WordPress', 'Elementor', 'Responsive Design'],
  liveUrl: 'https://fibersky.id',
  displayUrl: 'fibersky.id',
  preview: {
    desktop: '/projects/fibersky-desktop.webp',
    mobile: '/projects/fibersky-mobile.webp',
  },
};

export const FiberSkyProject: React.FC = () => {
  return (
    <ProjectShowcase
      project={PROJECT}
      background="bg-vscode-bg"
      accent={{
        label: 'text-blue-400',
        bar: 'bg-blue-500',
        cardBorder: 'border-blue-500',
        tagText: 'text-blue-300',
        tagBorder: 'border-blue-900',
        linkHover: 'hover:text-blue-400',
        linkUnderline: 'group-hover:border-blue-400',
      }}
      decor={<div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-3xl pointer-events-none"></div>}
    />
  );
};
