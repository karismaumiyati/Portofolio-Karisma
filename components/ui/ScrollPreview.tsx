import React from 'react';
import { ExternalLink } from 'lucide-react';

interface ScrollPreviewProps {
  src: string;
  alt: string;
  href: string;
  label: string; // used in the accessible link name, e.g. "Fiber Sky Indonesia"
  className?: string;
  showHint?: boolean;
}

/**
 * Clickable screenshot of a live site. The tall full-page image pans from top to bottom
 * while hovered (and slowly on its own on touch screens), and opens the site in a new tab.
 */
export const ScrollPreview: React.FC<ScrollPreviewProps> = ({ src, alt, href, label, className = '', showHint = true }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    aria-label={`Open ${label} live site in a new tab`}
    className={`group/preview relative block overflow-hidden bg-[#111111] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vscode-accent ${className}`}
  >
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      className="w-full h-full object-cover object-top transition-[object-position] duration-700 ease-in-out motion-safe:group-hover/preview:object-bottom group-hover/preview:duration-[7000ms] [@media(hover:none)_and_(prefers-reduced-motion:no-preference)]:animate-preview-pan"
    />
    {showHint && (
      <span className="absolute left-3 bottom-3 flex items-center gap-1.5 rounded bg-black/75 px-2.5 py-1 font-mono text-[10px] text-white opacity-0 transition-opacity group-hover/preview:opacity-100 group-focus-visible/preview:opacity-100 [@media(hover:none)]:opacity-100">
        Open live site <ExternalLink size={10} />
      </span>
    )}
  </a>
);
