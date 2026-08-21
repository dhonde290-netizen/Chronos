import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FolderLock,
  LayoutDashboard, 
  Clock, 
  Activity, 
  ShieldCheck, 
  FileText, 
  Camera, 
  Network, 
  Scale
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';

export const SidebarNav: React.FC = () => {
  const { metadata, evidence } = useCase();

  const navItems = [
    { path: '/cases', name: 'Case Archives', icon: FolderLock },
    { path: '/', name: 'Cockpit Overview', icon: LayoutDashboard },
    { path: '/timeline', name: 'Timeline & Alibi', icon: Clock },
    { path: '/gait-analysis', name: 'Gait & Video', icon: Activity },
    { path: '/legal-audit', name: 'Legal & Merkle', icon: ShieldCheck },
    { path: '/court-dossier', name: 'Court Dossier', icon: FileText },
    { path: '/field-capture', name: 'Field Intake', icon: Camera },
    { path: '/knowledge-graph', name: 'Case Graph', icon: Network },
    { path: '/debate-arena', name: 'Debate Arena', icon: Scale },
  ];

  return (
    <aside className="w-56 bg-[#0e1015]/65 backdrop-blur-xl border-r border-white/10 flex flex-col justify-between select-none z-20 shrink-0 h-[calc(100vh-3.5rem)] sticky top-14">
      {/* Navigation Links */}
      <div className="py-4 px-2.5 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono font-bold tracking-wider text-[#626a78] uppercase">
          Investigation Suite
        </div>

        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-[#00daf3]/10 text-[#00daf3] font-semibold border border-[#00daf3]/20 shadow-[0_0_12px_rgba(0,218,243,0.15)]'
                  : 'text-[#949ca8] hover:bg-[#14171f]/80 hover:text-[#f0f2f5]'
              }`
            }
          >
            <item.icon className="w-4 h-4 shrink-0" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>

      {/* Vault Status Footer */}
      <div className="p-3 m-3 rounded-lg bg-[#14171f]/80 backdrop-blur-md border border-white/5 text-xs font-mono text-[#949ca8] space-y-1 shadow-md">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#f0f2f5] font-semibold">{metadata.caseId}</span>
          <span className="text-[#00daf3] font-bold">{evidence.length} ITEMS</span>
        </div>
        <div className="text-[10px] text-[#626a78] truncate">{metadata.codeName}</div>
      </div>
    </aside>
  );
};
