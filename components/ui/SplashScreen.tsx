import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  // Called when the splash starts fading out, so the page underneath can begin its intro.
  onReveal: () => void;
}

const SHOW_MS = 1300;
const FADE_MS = 500;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onReveal }) => {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLeaving(true), SHOW_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    onReveal();
    const timer = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;

  return (
    <div
      role="status"
      aria-label="Opening workspace"
      onClick={() => setLeaving(true)}
      className={`fixed inset-0 z-[200] bg-[#1e1e1e] flex flex-col items-center justify-center select-none transition-opacity duration-500 ${leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="animate-splash-pop flex flex-col items-center">
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/9/9a/Visual_Studio_Code_1.35_icon.svg"
          alt=""
          className="w-20 h-20 drop-shadow-[0_0_30px_rgba(0,122,204,0.35)]"
        />
        <p className="mt-6 font-mono text-sm text-[#cccccc]">Opening workspace</p>
        <p className="mt-1 font-mono text-xs text-gray-500">~/karisma-portfolio</p>
        <div className="mt-5 w-48 h-0.5 bg-[#333333] rounded-full overflow-hidden">
          <div className="h-full w-1/3 bg-vscode-accent animate-splash-progress"></div>
        </div>
      </div>
    </div>
  );
};
