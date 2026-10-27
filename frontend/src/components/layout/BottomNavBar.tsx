import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Clock, 
  Activity, 
  ShieldCheck, 
  FileText, 
  Menu 
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';

export const BottomNavBar: React.FC = () => {
  const { isCaseSelected, mobileNavOpen, setMobileNavOpen } = useCase();
  const location = useLocation();

  // Only render on active investigation routes (not on /cases or /login)
  if (!isCaseSelected || location.pathname === '/cases' || location.pathname === '/login') {
    return null;
  }

  const primaryNavItems = [
    { path: '/', name: 'Overview', icon: LayoutDashboard },
    { path: '/timeline', name: 'Timeline', icon: Clock },
    { path: '/vision-gait', name: 'Vision', icon: Activity },
    { path: '/legal-audit', name: 'Legal', icon: ShieldCheck },
    { path: '/court-dossier', name: 'Dossier', icon: FileText },
  ];

  const isMoreActive = ['/knowledge-graph', '/debate-arena'].includes(location.pathname);

  return (
    <nav 
      aria-label="Mobile Navigation Bar"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#021024]/95 backdrop-blur-2xl border-t border-white/15 shadow-[0_-4px_24px_rgba(2,16,36,0.4)] px-1.5 py-1.5 flex items-center justify-around safe-bottom lg:hidden select-none"
    >
      {primaryNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.path === '/' 
          ? location.pathname === '/' 
          : location.pathname.startsWith(item.path);

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={`flex-1 min-w-0 py-1 px-1 flex flex-col items-center justify-center rounded-xl transition-all cursor-pointer ${
              isActive 
                ? 'text-[#00daf3] font-bold bg-white/10 shadow-xs' 
                : 'text-slate-400 hover:text-white font-medium'
            }`}
          >
            <div className={`p-1 rounded-lg transition-transform ${isActive ? 'scale-110 text-[#00daf3]' : ''}`}>
              <Icon className="w-4 h-4 shrink-0" />
            </div>
            <span className="text-[10px] tracking-tight leading-none mt-0.5 truncate max-w-full">
              {item.name}
            </span>
          </NavLink>
        );
      })}

      {/* Menu / More Button that toggles mobile drawer for Graph, Debate, Case details, etc. */}
      <button
        type="button"
        onClick={() => setMobileNavOpen(!mobileNavOpen)}
        className={`flex-1 min-w-0 py-1 px-1 flex flex-col items-center justify-center rounded-xl transition-all cursor-pointer ${
          isMoreActive || mobileNavOpen
            ? 'text-[#00daf3] font-bold bg-white/10 shadow-xs'
            : 'text-slate-400 hover:text-white font-medium'
        }`}
        title="Open Full Suite Menu"
      >
        <div className={`p-1 rounded-lg transition-transform ${isMoreActive || mobileNavOpen ? 'scale-110 text-[#00daf3]' : ''}`}>
          <Menu className="w-4 h-4 shrink-0" />
        </div>
        <span className="text-[10px] tracking-tight leading-none mt-0.5 truncate max-w-full">
          More
        </span>
      </button>
    </nav>
  );
};
