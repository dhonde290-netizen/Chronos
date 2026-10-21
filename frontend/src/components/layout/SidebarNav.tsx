import React, { useState } from 'react';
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
  Users
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';

export const SidebarNav: React.FC = () => {
  const { metadata, evidence, isCaseSelected, exitToArchives } = useCase();
  const { user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Hide the left side menu on the Case Archives page (/cases)
  // or until a case folder is clicked and entered
  if (!isCaseSelected || location.pathname === '/cases') {
    return null;
  }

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

  const handleReturnToFolders = () => {
    exitToArchives();
    navigate('/cases');
  };

  return (
    <aside 
      className={`${
        isCollapsed ? 'w-20' : 'w-64'
      } bg-[#0b0c0e]/80 backdrop-blur-2xl border-r border-white/5 flex flex-col justify-between select-none z-20 shrink-0 h-full shadow-[4px_0_30px_rgba(0,0,0,0.3)] transition-all duration-300 relative`}
    >
      {/* Top Profile Header (Referenced from Screenshot: User avatar with golden accent ring) */}
      <div className="pt-5 pb-3 px-4 border-b border-white/5 shrink-0">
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
                className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#10b981] border-2 border-[#0b0c0e] shadow-xs" 
                title="Officer Active / Key Certified"
              />
            </div>
            <div className="font-extrabold text-sm text-[#f0f2f5] tracking-wider uppercase truncate max-w-[200px]">
              {metadata?.leadInvestigator?.split(',')[0] || user?.officer_id || 'ALEX JOHNSON'}
            </div>
            <div className="text-[10px] font-mono text-[#949ca8] truncate max-w-[200px] mt-0.5">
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

      {/* Navigation Links with Signature Curved Active Tab */}
      <div className="flex-1 min-h-0 py-4 pl-3 pr-0 space-y-1 overflow-y-auto overflow-x-hidden smooth-scroll">
        <div className={`flex items-center ${isCollapsed ? 'justify-center pb-2' : 'justify-between pl-3 pr-4 pb-2'}`}>
          {!isCollapsed && (
            <span className="text-[9px] font-mono font-bold tracking-widest text-[#626a78] uppercase truncate">
              Investigation Suite
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
            className="p-1 rounded-lg text-[#626a78] hover:text-[#f0f2f5] hover:bg-white/5 transition-colors"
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
          } py-2 mb-2 rounded-full text-xs font-semibold text-[#949ca8] hover:text-[#f0f2f5] hover:bg-white/5 transition-all group interactive-press`}
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:-translate-x-1" />
          {!isCollapsed && <span className="tracking-wide uppercase text-[11px] truncate">All Case Folders</span>}
        </button>

        {investigationNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `sidebar-curve-nav-item py-2.5 ${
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

      {/* Active Investigators & Vault Status Card (Referenced from Screenshot: Active Users + Network Map) */}
      {!isCollapsed ? (
        <div className="p-3.5 m-3 rounded-2xl bg-[#121418]/80 backdrop-blur-xl border border-white/5 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between text-[10px] font-mono mb-2">
            <span className="text-[#949ca8] font-bold tracking-wider uppercase flex items-center gap-1.5">
              <Users className="w-3 h-3 text-[#f59e0b]" />
              <span>Active Field Units</span>
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
              SYNCED
            </span>
          </div>

          {/* Overlapping Avatar Stack with +4 Chip */}
          <div className="flex items-center space-x-1.5 mb-2.5">
            <div className="flex -space-x-2 overflow-hidden">
              <img className="inline-block h-6 w-6 rounded-full ring-2 ring-[#0b0c0e] object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" alt="Inv 1" />
              <img className="inline-block h-6 w-6 rounded-full ring-2 ring-[#0b0c0e] object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" alt="Inv 2" />
              <img className="inline-block h-6 w-6 rounded-full ring-2 ring-[#0b0c0e] object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100" alt="Inv 3" />
            </div>
            <span className="flex items-center justify-center h-6 px-1.5 rounded-full bg-[#f59e0b] text-[#1a0f00] font-mono text-[10px] font-bold shadow-xs">
              +{evidence.length}
            </span>
          </div>

          {/* Mini Interconnected Flight/Forensic Node Arc Illustration */}
          <div className="relative h-11 w-full bg-[#0a0b0d]/70 rounded-xl border border-white/5 overflow-hidden flex items-center justify-center px-2">
            <svg viewBox="0 0 160 40" className="w-full h-full opacity-80">
              <path d="M 15 30 Q 50 5 85 25 T 145 15" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="15" cy="30" r="3" fill="#f59e0b" />
              <circle cx="85" cy="25" r="3" fill="#00daf3" />
              <circle cx="145" cy="15" r="3" fill="#10b981" />
              <line x1="15" y1="30" x2="85" y2="25" stroke="#00daf3" strokeWidth="0.8" opacity="0.4" />
            </svg>
            <span className="absolute bottom-1 right-2 text-[8px] font-mono text-[#626a78]">
              MERKLE-DAG // {metadata.caseId}
            </span>
          </div>
        </div>
      ) : (
        <div 
          className="p-2 m-2 rounded-xl bg-[#121418]/80 border border-white/5 text-center shadow-lg"
          title={`${metadata.caseId}: ${evidence.length} items`}
        >
          <div className="text-[10px] font-mono text-[#f59e0b] font-bold">
            +{evidence.length}
          </div>
          <div className="text-[7px] font-mono text-[#626a78] uppercase tracking-wider">
            VAULT
          </div>
        </div>
      )}
    </aside>
  );
};
