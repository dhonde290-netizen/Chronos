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
  ArrowLeft,
  X
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';

export const SidebarNav: React.FC = () => {
  const { metadata, isCaseSelected, exitToArchives, mobileNavOpen, setMobileNavOpen } = useCase();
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
    <>
      {/* ── Desktop Merged Sidebar (Visible on lg+ screens) ── */}
      <aside 
        className={`hidden lg:flex ${
          isCollapsed ? 'w-20' : 'w-64'
        } bg-[#021024] text-white sidebar-merged flex flex-col justify-start select-none z-20 shrink-0 h-full transition-all duration-300 relative`}
      >
        {/* Top Profile Header (User avatar with golden accent ring) */}
        <div className="pt-5 pb-3 px-4 shrink-0">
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
                  className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#10b981] border-2 border-[#021024] shadow-xs" 
                  title="Officer Active / Key Certified"
                />
              </div>
              <div className="font-extrabold text-sm text-white tracking-wider uppercase truncate max-w-[200px]">
                {metadata?.leadInvestigator?.split(',')[0] || user?.officer_id || 'ALEX JOHNSON'}
              </div>
              <div className="text-[10px] font-mono text-[#38bdf8] truncate max-w-[200px] mt-0.5">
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
        <div className="flex-1 min-h-0 py-4 pl-3 pr-0 space-y-1 overflow-y-auto overflow-x-hidden no-scrollbar smooth-scroll relative z-20">
          <div className={`flex items-center ${isCollapsed ? 'justify-center pb-2' : 'justify-between pl-3 pr-4 pb-2'}`}>
            {!isCollapsed && (
              <span className="text-[9px] font-mono font-bold tracking-widest text-[#7DA0CA] uppercase truncate">
                Investigation Suite
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              title={isCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
              className="p-1 rounded-lg text-[#7DA0CA] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
            } py-2 mb-2 rounded-full text-xs font-semibold text-[#7DA0CA] hover:text-white hover:bg-white/10 transition-all group interactive-press cursor-pointer`}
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

      {/* ── Mobile & Tablet Drawer Backdrop Overlay (Visible on screens < lg) ── */}
      <div
        onClick={() => setMobileNavOpen(false)}
        className={`fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity duration-300 lg:hidden ${
          mobileNavOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* ── Mobile & Tablet Slide-out Drawer (Visible on screens < lg) ── */}
      <aside
        aria-hidden={!mobileNavOpen}
        className={`fixed top-0 bottom-0 left-0 w-72 max-w-[85vw] bg-[#021024] text-white z-50 shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out lg:hidden select-none safe-top safe-bottom border-r border-white/10 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header with Officer Card & Close Button */}
        <div className="pt-4 pb-3 px-4 border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg overflow-hidden bg-black/60 border border-[#00daf3]/40 flex items-center justify-center p-0.5">
                <img src="/chronos-symbol.png" alt="CHRONOS" className="w-full h-full object-cover" />
              </div>
              <span className="font-extrabold text-xs text-white tracking-wider">CHRONOS OS</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close Navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Investigator Profile */}
          <div className="flex items-center space-x-3 bg-white/5 p-2.5 rounded-2xl border border-white/10">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full p-0.5 border-2 border-[#f59e0b]">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250"
                  alt="Lead Investigator"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#10b981] border-2 border-[#021024]" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-white uppercase truncate">
                {metadata?.leadInvestigator?.split(',')[0] || user?.officer_id || 'ALEX JOHNSON'}
              </div>
              <div className="text-[10px] font-mono text-[#38bdf8] truncate mt-0.5">
                {user?.role ? user.role.replace('_', ' ') : 'LEAD INVESTIGATOR'} • #{user?.badge_number || '8821'}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Links */}
        <div className="flex-1 min-h-0 py-3 px-3 space-y-1 overflow-y-auto no-scrollbar smooth-scroll">
          <div className="px-3 pb-1 text-[9px] font-mono font-bold tracking-widest text-[#7DA0CA] uppercase">
            Investigation Suite
          </div>

          <button
            type="button"
            onClick={() => {
              handleReturnToFolders();
              setMobileNavOpen(false);
            }}
            className="w-full flex items-center space-x-3 px-3.5 py-2.5 mb-2 rounded-xl text-xs font-semibold text-[#7DA0CA] hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="tracking-wide uppercase text-[11px]">All Case Folders</span>
          </button>

          {investigationNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/' 
              ? location.pathname === '/' 
              : location.pathname === item.path;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileNavOpen(false)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#00daf3] text-[#05282e] shadow-md shadow-[#00daf3]/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#05282e]' : 'text-[#38bdf8]'}`} />
                <span className="tracking-wider uppercase text-[11px] truncate">
                  {item.name}
                </span>
              </NavLink>
            );
          })}
        </div>

        {/* Mobile Drawer Footer */}
        <div className="p-3 border-t border-white/10 bg-[#010b18] shrink-0">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400 truncate max-w-[140px]">DOCKET: {metadata?.caseId || 'ACTIVE'}</span>
            <span className="text-emerald-400 font-bold">MERKLE ANCHORED</span>
          </div>
        </div>
      </aside>
    </>
  );
};

