import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  FolderLock,
  LayoutDashboard, 
  Clock, 
  Activity, 
  ShieldCheck, 
  FileText, 
  Camera, 
  Network, 
  Scale,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Lock
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';

export const SidebarNav: React.FC = () => {
  const { metadata, evidence, isCaseSelected, exitToArchives } = useCase();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const navigate = useNavigate();

  // Active investigation sections (visible ONLY once a case folder is entered)
  const investigationNavItems = [
    { path: '/', name: 'Cockpit Overview', icon: LayoutDashboard },
    { path: '/timeline', name: 'Timeline & Alibi', icon: Clock },
    { path: '/gait-analysis', name: 'Gait & Video', icon: Activity },
    { path: '/legal-audit', name: 'Legal & Merkle', icon: ShieldCheck },
    { path: '/court-dossier', name: 'Court Dossier', icon: FileText },
    { path: '/field-capture', name: 'Field Intake', icon: Camera },
    { path: '/knowledge-graph', name: 'Case Graph', icon: Network },
    { path: '/debate-arena', name: 'Debate Arena', icon: Scale },
  ];

  const archivesNavItem = { path: '/cases', name: 'Case Archives', icon: FolderLock };

  // When no case is selected: ONLY Case Archives is visible.
  // Once the user enters a case: remove Case Archives from this list, and show ONLY the investigation sections!
  const visibleNavItems = isCaseSelected 
    ? investigationNavItems 
    : [archivesNavItem];

  const handleReturnToFolders = () => {
    exitToArchives();
    navigate('/cases');
  };

  return (
    <aside 
      className={`${
        isCollapsed ? 'w-16' : 'w-60'
      } bg-[#0b0c0e]/60 backdrop-blur-md border-r border-white/5 flex flex-col justify-between select-none z-20 shrink-0 h-full shadow-[4px_0_24px_rgba(0,0,0,0.2)] transition-all duration-300`}
    >
      {/* Navigation Links */}
      <div className="flex-1 min-h-0 py-5 px-3 space-y-1.5 overflow-y-auto overflow-x-hidden">
        <div className={`flex items-center ${isCollapsed ? 'justify-center pb-3' : 'justify-between px-3 pb-3'}`}>
          {!isCollapsed && (
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#626a78] uppercase truncate">
              {isCaseSelected ? 'Investigation Suite' : 'Case Directory'}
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

        {/* Dedicated "All Case Folders" Button: ONLY shown when inside a case to navigate back */}
        {isCaseSelected && (
          <button
            type="button"
            onClick={handleReturnToFolders}
            title="Return to All Case Folders"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-0' : 'space-x-2 px-3'
            } py-2 mb-3 rounded-xl text-xs font-semibold text-[#00daf3] bg-[#00daf3]/10 hover:bg-[#00daf3]/20 border border-[#00daf3]/30 transition-all shadow-[0_0_12px_rgba(0,218,243,0.15)] group`}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:-translate-x-1" />
            {!isCollapsed && <span className="tracking-wide truncate">All Case Folders</span>}
          </button>
        )}

        {visibleNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `flex items-center ${isCollapsed ? 'justify-center px-0 py-2.5' : 'space-x-3 px-3.5 py-2.5'} rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-[#00daf3]/15 to-transparent text-[#00daf3] font-semibold shadow-[inset_2px_0_0_#00daf3]'
                  : 'text-[#949ca8] hover:bg-[#121418]/80 hover:text-[#f0f2f5] hover:shadow-[inset_2px_0_0_rgba(255,255,255,0.1)]'
              }`
            }
          >
            <item.icon className="w-4 h-4 shrink-0 transition-colors group-hover:text-[#f0f2f5]" />
            {!isCollapsed && <span className="tracking-wide truncate">{item.name}</span>}
          </NavLink>
        ))}

        {/* Explanatory badge when on folder selection mode */}
        {!isCaseSelected && !isCollapsed && (
          <div className="mt-4 p-3 rounded-xl bg-[#121418]/50 border border-white/5 space-y-1.5">
            <div className="flex items-center space-x-1.5 text-[10px] font-mono font-bold text-[#00daf3] uppercase tracking-wider">
              <Lock className="w-3 h-3 text-[#00daf3]" />
              <span>Select A Case</span>
            </div>
            <p className="text-[11px] text-[#949ca8] leading-relaxed">
              Click any case folder from the archives to unlock Cockpit, Evidence Vault, and Timeline.
            </p>
          </div>
        )}
      </div>

      {/* Vault Status Footer (Only shown when a case is active) */}
      {isCaseSelected ? (
        !isCollapsed ? (
          <div className="p-4 m-4 rounded-xl bg-gradient-to-b from-[#121418]/80 to-[#0e1015]/80 backdrop-blur-xl border border-white/5 text-xs font-mono space-y-1.5 shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-[#00daf3]/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#f0f2f5] font-semibold tracking-wide">{metadata.caseId}</span>
              <span className="text-[#00daf3] font-bold px-1.5 py-0.5 rounded bg-[#00daf3]/10">{evidence.length} ITEMS</span>
            </div>
            <div className="text-[10px] text-[#626a78] truncate tracking-wide">{metadata.codeName}</div>
          </div>
        ) : (
          <div 
            className="p-2.5 m-2 rounded-xl bg-gradient-to-b from-[#121418]/80 to-[#0e1015]/80 backdrop-blur-xl border border-white/5 text-center shadow-lg relative overflow-hidden group"
            title={`${metadata.caseId} (${metadata.codeName}): ${evidence.length} items`}
          >
            <div className="text-[10px] font-mono text-[#00daf3] font-bold">
              {evidence.length}
            </div>
            <div className="text-[8px] font-mono text-[#626a78] uppercase tracking-wider">
              VAULT
            </div>
          </div>
        )
      ) : (
        !isCollapsed && (
          <div className="p-3 m-3 rounded-xl bg-[#121418]/30 border border-white/5 text-[10px] font-mono text-[#626a78] text-center tracking-wider">
            ARCHIVES VIEW
          </div>
        )
      )}
    </aside>
  );
};
