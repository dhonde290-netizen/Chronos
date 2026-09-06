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
    <aside className="w-60 bg-[#0b0c0e]/60 backdrop-blur-md border-r border-white/5 flex flex-col justify-between select-none z-20 shrink-0 h-[calc(100vh-4rem)] sticky top-16 shadow-[4px_0_24px_rgba(0,0,0,0.2)]">
      {/* Navigation Links */}
      <div className="py-5 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-3 text-[10px] font-mono font-bold tracking-widest text-[#626a78] uppercase">
          Investigation Suite
        </div>

        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-[#00daf3]/15 to-transparent text-[#00daf3] font-semibold shadow-[inset_2px_0_0_#00daf3]'
                  : 'text-[#949ca8] hover:bg-[#121418]/80 hover:text-[#f0f2f5] hover:shadow-[inset_2px_0_0_rgba(255,255,255,0.1)]'
              }`
            }
          >
            <item.icon className={`w-4 h-4 shrink-0 transition-colors ${
              // Note: isActive logic is implicit via the parent class, but we use group-hover for the inactive state icon
              'group-hover:text-[#f0f2f5]'
            }`} />
            <span className="tracking-wide">{item.name}</span>
          </NavLink>
        ))}
      </div>

      {/* Vault Status Footer */}
      <div className="p-4 m-4 rounded-xl bg-gradient-to-b from-[#121418]/80 to-[#0e1015]/80 backdrop-blur-xl border border-white/5 text-xs font-mono space-y-1.5 shadow-lg relative overflow-hidden group">
        {/* Subtle glow effect */}
        <div className="absolute inset-0 bg-[#00daf3]/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#f0f2f5] font-semibold tracking-wide">{metadata.caseId}</span>
          <span className="text-[#00daf3] font-bold px-1.5 py-0.5 rounded bg-[#00daf3]/10">{evidence.length} ITEMS</span>
        </div>
        <div className="text-[10px] text-[#626a78] truncate tracking-wide">{metadata.codeName}</div>
      </div>
    </aside>
  );
};
