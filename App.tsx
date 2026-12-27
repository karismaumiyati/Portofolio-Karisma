import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { Header } from './components/layout/Header';
import { ActivityBar } from './components/layout/ActivityBar';
import { SideBar } from './components/layout/SideBar';
import { StatusBar } from './components/layout/StatusBar';
import { Minimap } from './components/layout/Minimap';
import { Hero } from './components/sections/Hero';
import { About } from './components/sections/About';
import { RunProject } from './components/sections/RunProject';
import { FiberSkyProject } from './components/sections/FiberSkyProject';
import { PhotoboothPermadProject } from './components/sections/PhotoboothPermadProject';
import { QuizProject } from './components/sections/QuizProject';
import { Contact } from './components/sections/Contact';
import { MouseTrail } from './components/ui/MouseTrail';
import { SplashScreen } from './components/ui/SplashScreen';
import { prefersReducedMotion, sessionFlag } from './hooks/useInView';
import { FILE_TABS } from './constants';
import { SectionId } from './types';
import { X, Code2, FileJson, FileType, FileText, Info } from 'lucide-react';

// The pixel pets load after the page itself.
const PetFloor = lazy(() => import('./components/pets/PetFloor'));

// These sections stay hidden until the "Run Project" terminal has launched them.
const PROJECT_SECTIONS: SectionId[] = ['fiber-sky', 'photobooth-permad', 'quiz'];

function App() {
  const [activeActivity, setActiveActivity] = useState('explorer');
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  // Phones and small tablets start with the explorer closed so it doesn't cover the page; it opens on tap.
  const [sidebarVisible, setSidebarVisible] = useState(() => window.innerWidth >= 1024);
  const toggleSidebar = () => setSidebarVisible((visible) => !visible);
  const [showOrientationAlert, setShowOrientationAlert] = useState(false);

  // Splash plays once per visit (and never with reduced motion); the hero intro waits for it.
  const [showSplash] = useState(() => !sessionFlag.get('workspace-opened') && !prefersReducedMotion());
  const [booted, setBooted] = useState(!showSplash);
  const handleReveal = useCallback(() => {
    sessionFlag.set('workspace-opened');
    setBooted(true);
  }, []);

  const [projectsLaunched, setProjectsLaunched] = useState(() => sessionFlag.get('projects-launched'));
  const [runSignal, setRunSignal] = useState(0);
  const pendingTarget = useRef<SectionId | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll only the editor pane. Element.scrollIntoView() also scrolls the overflow-hidden layout
  // wrappers on short (landscape phone) screens, which pushed the tab bar out of view.
  const scrollToElement = (id: string) => {
    const scroller = scrollRef.current;
    const element = document.getElementById(id);
    if (!scroller || !element) return;
    const top = element.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top, behavior: 'smooth' });
  };

  const handleLaunched = useCallback(() => {
    sessionFlag.set('projects-launched');
    setProjectsLaunched(true);
    const target = pendingTarget.current ?? 'fiber-sky';
    pendingTarget.current = null;
    // Give React a moment to render the project sections, then glide down to them.
    window.setTimeout(() => scrollToElement(target), 250);
  }, []);

  // Scroll to section logic
  const scrollToSection = (id: SectionId) => {
    // Below md the explorer floats over the page, so close it once a file is picked.
    if (window.innerWidth < 768) setSidebarVisible(false);
    if (!projectsLaunched && PROJECT_SECTIONS.includes(id)) {
      // Project not launched yet: go to the terminal, run it, then continue to the project.
      pendingTarget.current = id;
      setRunSignal((n) => n + 1);
      scrollToElement('run-projects');
      return;
    }
    scrollToElement(id);
  };

  // Check orientation logic
  useEffect(() => {
    const checkOrientation = () => {
      const isMobile = window.innerWidth < 768;
      const isPortrait = window.innerHeight > window.innerWidth;
      if (isMobile && isPortrait) {
        setShowOrientationAlert(true);
      } else {
        setShowOrientationAlert(false);
      }
    };

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Intersection Observer to update active tab based on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId);
          }
        });
      },
      { threshold: 0.2 } // Trigger when 20% visible
    );

    FILE_TABS.forEach((tab) => {
      const el = document.getElementById(tab.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [projectsLaunched]); // project sections only exist once launched

  const getTabIcon = (iconStr: string) => {
     switch (iconStr) {
       case 'tsx': return <Code2 size={13} className="text-[#519aba] mr-1.5" />;
       case 'json': return <FileJson size={13} className="text-[#cbcb41] mr-1.5" />;
       case 'css': return <FileType size={13} className="text-[#42a5f5] mr-1.5" />;
       case 'js': return <Code2 size={13} className="text-[#f1e05a] mr-1.5" />;
       case 'md': return <FileText size={13} className="text-[#9e9e9e] mr-1.5" />;
       default: return <FileText size={13} className="text-[#9e9e9e] mr-1.5" />;
     }
  }

  return (
    // dvh, not just vh: on phones and tablets 100vh reaches behind the browser's own bars and hides the bottom.
    <div className="flex flex-col h-screen supports-[height:100dvh]:h-dvh bg-vscode-bg text-vscode-text font-sans overflow-hidden">
      {showSplash && <SplashScreen onReveal={handleReveal} />}
      <MouseTrail />
      <Header sidebarVisible={sidebarVisible} onToggleSidebar={toggleSidebar} />
      
      <div className="flex flex-1 overflow-hidden relative z-10">
        <div className="hidden sm:flex flex-col h-full overflow-hidden bg-vscode-activity z-40 border-r border-[#1e1e1e]">
           <ActivityBar 
               activeTab={activeActivity} 
               setActiveTab={setActiveActivity} 
               toggleSidebar={toggleSidebar}
               sidebarVisible={sidebarVisible}
           />
        </div>
        
        <div className={`${sidebarVisible ? 'flex' : 'hidden'} md:flex flex-col h-full bg-vscode-sidebar z-30 border-r border-[#1e1e1e] absolute left-0 sm:left-[49px] md:static`}>
           <SideBar 
               scrollToSection={scrollToSection} 
               activeSection={activeSection} 
               visible={sidebarVisible} 
               activeActivity={activeActivity}
           />
        </div>

        {/* Below md the explorer is a drawer over the page: dim the page and close on tap outside. */}
        {sidebarVisible && (
            <div
                data-sidebar-backdrop
                aria-hidden="true"
                onClick={() => setSidebarVisible(false)}
                className="md:hidden absolute inset-0 z-20 bg-black/50"
            ></div>
        )}

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e] overflow-hidden min-w-0">
            {/* Editor Tabs */}
            <div className="flex bg-[#252526] overflow-x-auto no-scrollbar border-b border-[#252526]">
                {FILE_TABS.map((tab) => (
                    <div 
                        key={tab.id}
                        onClick={() => scrollToSection(tab.id)}
                        className={`flex items-center px-3 py-2 text-[13px] cursor-pointer border-r border-[#252526] min-w-fit select-none h-9 ${
                            activeSection === tab.id 
                            ? 'bg-[#1e1e1e] text-white border-t border-t-vscode-accent' 
                            : 'bg-[#2d2d2d] text-[#969696] hover:bg-[#2a2a2a]'
                        }`}
                    >
                        {getTabIcon(tab.icon)}
                        <span className={`${activeSection === tab.id ? 'text-white' : 'text-[#969696] italic'}`}>
                             {tab.name}
                        </span>
                        {activeSection === tab.id && <X size={14} className="ml-2 p-0.5 hover:bg-[#4b4b4b] rounded-sm text-white" />}
                    </div>
                ))}
            </div>
            
            {/* Scrollable Content (from xl, the right padding is the minimap's column; keep it equal to MINIMAP_WIDTH) */}
            <div className="flex-1 relative min-h-0">
                <div ref={scrollRef} className="absolute inset-0 overflow-y-auto scroll-smooth xl:pr-[76px]" id="main-scroll">
                    <div ref={contentRef}>
                        <Hero ready={booted} />
                        <About />
                        <RunProject launched={projectsLaunched} runSignal={runSignal} onLaunched={handleLaunched} />
                        {projectsLaunched && (
                            <div className="motion-safe:animate-fade-in">
                                <FiberSkyProject />
                                <PhotoboothPermadProject />
                                <QuizProject />
                            </div>
                        )}
                        <Contact />
                        {/* Floor for the pixel pets, so the end of the page can scroll clear of them. */}
                        <div aria-hidden="true" className="h-24 bg-black"></div>
                    </div>
                </div>
                <Minimap scrollRef={scrollRef} contentRef={contentRef} />
                <Suspense fallback={null}>
                    <PetFloor />
                </Suspense>
            </div>
        </div>
      </div>

      <StatusBar activeSection={activeSection} />

      {/* VS Code Style Notification Toast */}
      {showOrientationAlert && (
          <div className="fixed bottom-36 right-4 z-[100] max-w-sm w-full bg-[#252526] border border-[#454545] shadow-2xl rounded-sm animate-float">
              <div className="flex items-center justify-between px-3 py-2 bg-[#1e1e1e] border-b border-[#454545]">
                  <div className="flex items-center text-vscode-accent text-xs font-bold">
                      <Info size={14} className="mr-2" />
                      Recommendation
                  </div>
                  <X 
                    size={14} 
                    className="cursor-pointer text-gray-400 hover:text-white" 
                    onClick={() => setShowOrientationAlert(false)}
                  />
              </div>
              <div className="p-4 flex gap-3">
                  <div className="text-sm text-gray-300">
                      Rekomendasi dibuka landscape atau dengan laptop/desktop untuk pengalaman terbaik.
                  </div>
              </div>
              <div className="px-3 py-2 flex gap-2 justify-end">
                   <button 
                      onClick={() => setShowOrientationAlert(false)}
                      className="px-3 py-1 text-xs bg-[#0e639c] text-white hover:bg-[#1177bb] rounded-sm"
                   >
                       Dismiss
                   </button>
              </div>
          </div>
      )}
    </div>
  );
}

export default App;
