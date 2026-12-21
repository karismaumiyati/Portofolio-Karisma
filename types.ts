import { LucideIcon } from "lucide-react";

export interface Project {
  id: SectionId;
  number: string; // shown as "01. Project"
  title: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  displayUrl: string; // shown in the mock browser address bar
  preview: {
    desktop: string; // tall full-page screenshot, panned on hover
    mobile: string;
  };
}

export interface Skill {
  name: string;
  level: number; // 0-100
  icon?: LucideIcon;
}

export type SectionId = 
  | 'hero' 
  | 'about' 
  | 'fiber-sky' 
  | 'photobooth-permad'
  | 'quiz'
  | 'python'
  | 'contact';

export interface FileTab {
  id: SectionId;
  name: string;
  icon: string; // extension e.g. .tsx, .py, .css
  language: string; // for status bar
}
