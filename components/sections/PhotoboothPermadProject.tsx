import React from 'react';
import { Project } from '../../types';
import { ProjectShowcase } from './ProjectShowcase';

const PROJECT: Project = {
  id: 'photobooth-permad',
  number: '02',
  title: 'Photobooth Permad',
  description:
    'A web photobooth for Pionir Permadani 2026 (Vokasi Muda) with 1-photo and 3-photo frames. Guests can shoot with their camera or upload from the gallery, then download or share a 9:16 photo strip.',
  techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Canvas API'],
  liveUrl: 'https://photobooth-vokasi-muda.vercel.app',
  displayUrl: 'photobooth-vokasi-muda.vercel.app',
  preview: {
    desktop: '/projects/photobooth-permad-desktop.webp',
    mobile: '/projects/photobooth-permad-mobile.webp',
  },
};

export const PhotoboothPermadProject: React.FC = () => {
  return (
    <ProjectShowcase
      project={PROJECT}
      background="bg-[#201522]"
      accent={{
        label: 'text-pink-300',
        bar: 'bg-pink-400',
        cardBorder: 'border-pink-400',
        tagText: 'text-pink-200',
        tagBorder: 'border-pink-900',
        linkHover: 'hover:text-pink-300',
        linkUnderline: 'group-hover:border-pink-300',
      }}
      decor={
        <>
          <div className="absolute top-[-120px] left-[-120px] w-[420px] h-[420px] bg-pink-600/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-[-160px] right-[-120px] w-[520px] h-[520px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        </>
      }
    />
  );
};
