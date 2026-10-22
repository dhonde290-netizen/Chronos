import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Clock, 
  Activity, 
  ShieldCheck, 
  FileText, 
  Network, 
  Scale, 
  ChevronLeft, 
  ChevronRight, 
  ArrowLeft 
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';

export const SidebarNav: React.FC = () => {
  const { metadata, isCaseSelected, exitToArchives } = useCase();
  const { user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [sliderStyle, setSliderStyle] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 40,
    ready: false,
  });

  // Active investigation sections (visible once a case folder is entered)
  const investigationNavItems = [
    { path: '/', name: 'DASHBOARD', icon: LayoutDashboard },
    { path: '/timeline', name: 'TIMELINE & ALIBI', icon: Clock },
    { path: '/vision-gait', name: 'VISION & GAIT', icon: Activity },
    { path: '/legal-audit', name: 'LEGAL & MERKLE', icon: ShieldCheck },
    { path: '/court-dossier', name: 'COURT DOSSIER', icon: FileText },
    { path: '/knowledge-graph', name: 'CASE GRAPH', icon: Network },
    { path: '/debate-arena', name: 'DEBATE ARENA', icon: Scale },
  ];

  const activeIndex = investigationNavItems.findIndex((item) =>
    item.path === '/' ? location.pathname === '/' : location.pathname === item.path
  );

  useLayoutEffect(() => {
    if (activeIndex !== -1 && navItemRefs.current[activeIndex]) {
      const el = navItemRefs.current[activeIndex];
      if (el) {
        setSliderStyle({
          top: el.offsetTop,
          height: el.offsetHeight,
          ready: true,
        });
      }
    } else {
      setSliderStyle((prev) => ({ ...prev, ready: false }));
    }
  }, [location.pathname, activeIndex, isCollapsed]);

  useEffect(() => {
    const handleResize = () => {
      if (activeIndex !== -1 && navItemRefs.current[activeIndex]) {
        const el = navItemRefs.current[activeIndex];
        if (el) {
          setSliderStyle({
            top: el.offsetTop,
            height: el.offsetHeight,
            ready: true,
          });
        }
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIndex]);

  const handleReturnToFolders = () => {
    exitToArchives();
    navigate('/cases');
  };

  // Hide the left side menu on the Case Archives page (/cases)
  // or until a case folder is clicked and entered
  if (!isCaseSelected || location.pathname === '/cases') {
    return null;
  }

  return (
    <aside 
      className={`${
        isCollapsed ? 'w-20' : 'w-64'
      } bg-white/95 backdrop-blur-2xl sidebar-merged flex flex-col justify-start select-none z-20 shrink-0 h-full transition-all duration-300 relative`}
    >
      {/* Top Profile Header (Referenced from Screenshot: User avatar with golden accent ring) */}
      <div className="pt-5 pb-3 px-4 border-b border-slate-200/60 shrink-0">
        {!isCollapsed ? (
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-2.5">
              <div className="w-16 h-16 rounded-full p-0.5 border-2 border-[#f59e0b] shadow-[0_0_16px_rgba(245,158,11,0.25)]">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250"
                  alt="Lead Investigator"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div 
                className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#10b981] border-2 border-white shadow-xs" 
                title="Officer Active / Key Certified"
              />
            </div>
            <div className="font-extrabold text-sm text-[#021024] tracking-wider uppercase truncate max-w-[200px]">
              {metadata?.leadInvestigator?.split(',')[0] || user?.officer_id || 'ALEX JOHNSON'}
            </div>
            <div className="text-[10px] font-mono text-[#5483B3] truncate max-w-[200px] mt-0.5">
              {user?.role ? user.role.replace('_', ' ') : 'LEAD INVESTIGATOR'} • #{user?.badge_number || '8821'}
            </div>
          </div>
        ) : (
          <div className="flex justify-center" title={`${user?.officer_id || 'Investigator'} (Badge #${user?.badge_number || '8821'})`}>
            <div className="w-11 h-11 rounded-full p-0.5 border-2 border-[#f59e0b]">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250"
                alt="Lead Investigator"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Links with Signature Curved Active Slider */}
      <div className="flex-1 min-h-0 py-4 pl-3 pr-0 space-y-1 overflow-y-auto overflow-x-visible smooth-scroll relative z-20">
        <div className={`flex items-center ${isCollapsed ? 'justify-center pb-2' : 'justify-between pl-3 pr-4 pb-2'}`}>
          {!isCollapsed && (
            <span className="text-[9px] font-mono font-bold tracking-widest text-[#5483B3] uppercase truncate">
              Investigation Suite
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
            className="p-1 rounded-lg text-[#5483B3] hover:text-[#021024] hover:bg-[#eaf3fb] transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Dedicated "All Case Folders" Button to navigate back to Case Archives */}
        <button
          type="button"
          onClick={handleReturnToFolders}
          title="Return to All Case Folders"
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-0' : 'space-x-2.5 pl-4 pr-3'
          } py-2 mb-2 rounded-full text-xs font-semibold text-[#5483B3] hover:text-[#021024] hover:bg-[#eaf3fb] transition-all group interactive-press`}
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:-translate-x-1" />
          {!isCollapsed && <span className="tracking-wide uppercase text-[11px] truncate">All Case Folders</span>}
        </button>

        {/* Relative container for items and the animated sliding active cutout */}
        <div className="relative space-y-1">
          {/* Animated Curved Slider that glides smoothly to the active section */}
          <div
            className="sidebar-curve-slider"
            style={{
              transform: `translateY(${sliderStyle.top}px)`,
              height: `${sliderStyle.height}px`,
              opacity: sliderStyle.ready ? 1 : 0,
            }}
          />

          {investigationNavItems.map((item, index) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              ref={(el) => {
                navItemRefs.current[index] = el;
              }}
              title={isCollapsed ? item.name : undefined}
              className={({ isActive }) =>
                `sidebar-curve-nav-item py-2.5 relative z-20 ${
                  isCollapsed ? 'justify-center px-0' : 'space-x-3.5 pl-4 pr-3'
                } ${isActive ? 'sidebar-curve-nav-item-active' : 'sidebar-curve-nav-item-idle'}`
              }
            >
              <item.icon className="w-4 h-4 shrink-0 nav-item-icon" />
              {!isCollapsed && (
                <span className="tracking-wider text-[11px] uppercase font-bold truncate">
                  {item.name}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </aside>
  );
};
