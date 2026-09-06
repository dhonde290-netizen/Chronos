import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { EvidenceCard } from '../shared/EvidenceCard';
import { 
  Users, 
  Cpu, 
  FileText, 
  Layers, 
  CheckCircle2, 
  ArrowUpRight,
  Activity,
  ShieldAlert,
  Database,
  Crosshair,
  X,
  AlertTriangle,
  Image
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DashboardScreen: React.FC = () => {
  const { 
    metadata, 
    evidence, 
    suspects, 
    selectedEvidence, 
    setSelectedEvidence,
    selectedSuspect,
    setSelectedSuspect,
    setCopilotOpen,
    sendCopilotQuery
  } = useCase();

  const [filterType, setFilterType] = useState<string>('ALL');
  const navigate = useNavigate();

  const filteredEvidence = filterType === 'ALL' 
    ? evidence 
    : evidence.filter(e => e.type === filterType);

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto w-full">
      
      {/* Header Section */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center space-x-3 text-[10px] font-mono text-[#00daf3] tracking-widest uppercase mb-2">
            <span className="flex items-center space-x-1.5 bg-[#00daf3]/10 px-2 py-0.5 rounded border border-[#00daf3]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00daf3] animate-pulse" />
              <span>Active Operation</span>
            </span>
            <span className="opacity-50">///</span>
            <span>{metadata.codeName}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-[#f0f2f5] tracking-tight mb-2 shadow-sm flex items-center space-x-3">
            <span>Investigation Cockpit</span>
          </h1>
          <p className="text-sm text-[#949ca8] max-w-2xl font-light">
            Tactical overview of physical & digital evidentiary synthesis. All intelligence updates are synchronized with the Merkle ledger in real-time.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setCopilotOpen(true);
              sendCopilotQuery("Run Z3 SMT Alibi Verification on Suspect Marcus Vance");
            }}
            className="group relative px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] font-bold text-xs flex items-center space-x-2 transition-all shadow-[0_0_20px_rgba(0,218,243,0.25)] hover:shadow-[0_0_30px_rgba(0,218,243,0.4)] hover:-translate-y-0.5 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <Cpu className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Z3 SMT Verification</span>
          </button>
          
          <button
            onClick={() => navigate('/court-dossier')}
            className="px-4 py-2.5 rounded-xl bg-[#121418]/80 hover:bg-[#1a1d24] border border-white/10 text-[#e2e4e9] font-semibold text-xs flex items-center space-x-2 transition-all hover:border-[#00daf3]/30 hover:text-[#00daf3]"
          >
            <FileText className="w-4 h-4" />
            <span>Court Dossier</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
        
        {/* Left Column: Suspect Roster (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#f0f2f5] flex items-center space-x-2 uppercase tracking-wide">
              <Users className="w-4 h-4 text-[#00daf3]" />
              <span>Suspect Roster</span>
            </h2>
            <span className="text-[10px] font-mono text-[#00daf3] bg-[#00daf3]/10 px-2 py-0.5 rounded-md border border-[#00daf3]/20">
              {suspects.length} POIs
            </span>
          </div>

          <div className="space-y-3">
            {suspects.map((suspect) => {
              const isSelected = selectedSuspect?.id === suspect.id;

              return (
                <div
                  key={suspect.id}
                  onClick={() => setSelectedSuspect(suspect)}
                  className={`group relative p-4 rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                    isSelected 
                      ? 'bg-gradient-to-br from-[#121418] to-[#0b0c0e] border-[#00daf3]/50 shadow-[0_0_20px_rgba(0,218,243,0.1)] scale-[1.02]' 
                      : 'bg-[#121418]/40 border-white/5 hover:border-[#00daf3]/30 hover:bg-[#121418]/60'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00daf3] shadow-[0_0_10px_#00daf3]" />
                  )}
                  
                  <div className="flex items-start space-x-4">
                    <div className="relative shrink-0">
                      <img
                        src={suspect.avatarUrl}
                        alt={suspect.name}
                        className={`w-16 h-16 rounded-xl object-cover border-2 transition-all ${isSelected ? 'border-[#00daf3]/50 grayscale-0' : 'border-[#232732] grayscale group-hover:grayscale-[50%]'}`}
                      />
                      <div className="absolute -bottom-1.5 -right-1.5 bg-[#0b0c0e] rounded-md p-0.5 border border-[#232732]">
                        <Crosshair className="w-3 h-3 text-[#ef4444]" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-bold text-sm truncate ${isSelected ? 'text-[#00daf3]' : 'text-[#f0f2f5] group-hover:text-[#e2e4e9]'}`}>
                          {suspect.name}
                        </h3>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold tracking-wider ${
                          suspect.threatLevel === 'HIGH' 
                            ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30' 
                            : 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
                        }`}>
                          {suspect.threatLevel}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-[#949ca8] flex items-center space-x-1.5 mb-1.5">
                        <span className="text-[#626a78]">AKA</span>
                        <span className="text-[#e2e4e9]">{suspect.alias}</span>
                      </div>
                      <div className="text-[10px] text-[#626a78] uppercase tracking-wide truncate">
                        {suspect.role}
                      </div>
                    </div>
                  </div>

                  <div className={`mt-4 pt-3 grid grid-cols-2 gap-2 text-xs font-mono transition-colors ${isSelected ? 'border-t border-[#00daf3]/20' : 'border-t border-white/5'}`}>
                    <div className="bg-[#0b0c0e]/50 p-2 rounded-lg flex flex-col space-y-1">
                      <span className="text-[#626a78] text-[9px] tracking-wider">GAIT MATCH</span>
                      <div className="flex items-center space-x-1.5">
                        <Activity className="w-3 h-3 text-[#00daf3]" />
                        <span className="text-[#00daf3] font-bold">{suspect.gaitMatchConfidence}%</span>
                      </div>
                    </div>
                    <div className="bg-[#0b0c0e]/50 p-2 rounded-lg flex flex-col space-y-1">
                      <span className="text-[#626a78] text-[9px] tracking-wider">ALIBI STATUS</span>
                      <div className="flex items-center space-x-1.5">
                        <ShieldAlert className="w-3 h-3 text-[#ef4444]" />
                        <span className="text-[#ef4444] font-bold truncate">{suspect.alibiStatus}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Graph Link */}
          <div className="p-5 rounded-xl border border-white/5 bg-gradient-to-br from-[#121418] to-[#0b0c0e] shadow-lg relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 group-hover:opacity-10 transition-opacity">
              <Database className="w-32 h-32 -mt-4 -mr-4" />
            </div>
            <h3 className="text-sm font-bold text-[#f0f2f5] mb-2 relative z-10 uppercase tracking-wide">Crime Scene Graph</h3>
            <p className="text-xs text-[#949ca8] leading-relaxed mb-4 relative z-10">
              Multi-hop linkages verified between Marcus Vance, recovered Sig Sauer 9mm, and vault keypad DNA.
            </p>
            <button
              onClick={() => navigate('/knowledge-graph')}
              className="w-full py-2 rounded-lg bg-[#1a1d24] border border-white/10 text-[#00daf3] hover:bg-[#00daf3]/10 hover:border-[#00daf3]/30 text-xs font-semibold flex items-center justify-center space-x-2 transition-all relative z-10"
            >
              <span>Explore Neural Graph</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Evidence Gallery (8 cols) */}
        <div className="xl:col-span-8 flex flex-col space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-[#f0f2f5] flex items-center space-x-2 uppercase tracking-wide">
              <Layers className="w-4 h-4 text-[#00daf3]" />
              <span>Evidence Vault</span>
              <span className="text-[10px] font-mono text-[#00daf3] bg-[#00daf3]/10 px-2 py-0.5 rounded-md border border-[#00daf3]/20 normal-case tracking-wider ml-1">
                {filteredEvidence.length} of {evidence.length} items
              </span>
            </h2>

            {/* Premium Segmented Control with per-type counts */}
            <div className="flex items-center p-1 bg-[#0b0c0e] rounded-lg border border-[#232732] shadow-inner text-[10px] font-mono tracking-wider font-bold overflow-x-auto hide-scrollbar">
              {(['ALL', 'BALLISTICS', 'DIGITAL', 'BIOMETRIC'] as const).map((tab) => {
                const count = tab === 'ALL' ? evidence.length : evidence.filter(e => e.type === tab).length;
                return (
                  <button
                    key={tab}
                    onClick={() => setFilterType(tab)}
                    className={`px-3 py-1.5 rounded-md transition-all duration-200 shrink-0 flex items-center space-x-1.5 ${
                      filterType === tab
                        ? 'bg-[#1a1d24] text-[#00daf3] shadow-md border border-white/5'
                        : 'text-[#626a78] hover:text-[#949ca8] hover:bg-[#121418]'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className={`text-[8px] px-1 py-0.5 rounded font-bold ${
                      filterType === tab ? 'bg-[#00daf3]/20 text-[#00daf3]' : 'bg-[#1a1d24] text-[#626a78]'
                    }`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Forensic Inspection Panel — Selected Evidence */}
          {selectedEvidence && (
            <div className="rounded-2xl border border-[#00daf3]/30 bg-gradient-to-br from-[#00daf3]/5 to-[#121418]/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.25)] overflow-hidden">
              {/* Panel header */}
              <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-white/5">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00daf3] animate-pulse" />
                    <span className="text-[10px] font-mono text-[#00daf3] font-bold tracking-widest uppercase">
                      Evidence Inspection — Active Selection
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#f0f2f5] tracking-tight leading-tight">
                    {selectedEvidence.title}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1.5">
                    <span className="text-[10px] font-mono text-[#626a78] tracking-wider">{selectedEvidence.tagNumber}</span>
                    <span className="text-[#626a78]">//</span>
                    <span className="text-[10px] font-mono text-[#949ca8]">{selectedEvidence.timestamp}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 shrink-0 ml-4">
                  <div className="text-[10px] font-mono font-bold tracking-wider px-2.5 py-1 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
                    {selectedEvidence.status.replace('_', ' ')}
                  </div>
                  <button
                    onClick={() => setSelectedEvidence(null)}
                    className="p-1.5 rounded-lg text-[#626a78] hover:text-[#f0f2f5] hover:bg-[#1a1d24] border border-transparent hover:border-white/10 transition-all"
                    title="Close Inspection Panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CCTV / image viewport */}
              {selectedEvidence.imageSrc && (
                <div className="relative h-48 w-full overflow-hidden border-b border-white/5 bg-[#0a0b0d] group">
                  <img
                    src={selectedEvidence.imageSrc}
                    alt={selectedEvidence.title}
                    className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b0d]/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-2 py-1 bg-[#0a0b0d]/70 backdrop-blur-sm rounded border border-white/10">
                    <Image className="w-3 h-3 text-[#00daf3]" />
                    <span className="text-[9px] font-mono text-[#00daf3] tracking-widest font-bold uppercase">CCTV Feed</span>
                  </div>
                  {selectedEvidence.alibiViolation && (
                    <div className="absolute top-3 right-3 flex items-center space-x-1.5 px-2 py-1 bg-[#ef4444]/20 backdrop-blur-sm rounded border border-[#ef4444]/40">
                      <AlertTriangle className="w-3 h-3 text-[#ef4444]" />
                      <span className="text-[9px] font-mono text-[#ef4444] tracking-widest font-bold uppercase">Alibi Violation</span>
                    </div>
                  )}
                </div>
              )}

              <div className="p-5 space-y-4">
                {/* Alibi contradiction callout (non-image evidence) */}
                {selectedEvidence.alibiViolation && !selectedEvidence.imageSrc && (
                  <div className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/30">
                    <AlertTriangle className="w-4 h-4 text-[#ef4444] shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#ef4444] tracking-wide">SMT Solver: Alibi Contradiction Detected</div>
                      <div className="text-[10px] text-[#949ca8] mt-0.5">This evidence directly contradicts the suspect's stated alibi. Z3 theorem prover result logged.</div>
                    </div>
                  </div>
                )}

                {/* Description */}
                <p className="text-sm text-[#949ca8] leading-relaxed">
                  {selectedEvidence.description}
                </p>

                {/* Data grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-[#0b0c0e]/60 p-3 rounded-xl border border-white/5 flex flex-col space-y-1">
                    <span className="text-[#626a78] text-[9px] font-mono tracking-widest uppercase">Location of Origin</span>
                    <span className="text-[#e2e4e9] font-semibold truncate">{selectedEvidence.location}</span>
                  </div>
                  <div className="bg-[#0b0c0e]/60 p-3 rounded-xl border border-white/5 flex flex-col space-y-1">
                    <span className="text-[#626a78] text-[9px] font-mono tracking-widest uppercase">Chain of Custody</span>
                    <span className="text-[#e2e4e9] font-semibold truncate">{selectedEvidence.collector}</span>
                  </div>
                  <div className="bg-[#0b0c0e]/60 p-3 rounded-xl border border-white/5 flex flex-col space-y-1">
                    <span className="text-[#626a78] text-[9px] font-mono tracking-widest uppercase">Forensic Match</span>
                    <span className={`font-bold text-sm leading-none mt-0.5 ${
                      (selectedEvidence.confidenceScore ?? 0) >= 95 ? 'text-[#10b981]' : 'text-[#00daf3]'
                    }`}>{selectedEvidence.confidenceScore ?? 99.0}%</span>
                  </div>
                </div>

                {/* Dual-signature row */}
                {selectedEvidence.dualSignatures && (
                  <div className="px-4 py-3 rounded-xl bg-[#10b981]/5 border border-[#10b981]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
                      <div>
                        <div className="text-xs text-[#10b981] font-semibold tracking-wide">Cryptographic Dual-Custody Verified</div>
                        <div className="text-[10px] text-[#949ca8] mt-0.5">
                          Signed by {selectedEvidence.dualSignatures.officer} & {selectedEvidence.dualSignatures.custodian}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#626a78] bg-[#0b0c0e]/50 px-2 py-1 rounded shrink-0">
                      {selectedEvidence.dualSignatures.timestamp}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Evidence Grid */}
          {filteredEvidence.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 content-start">
              {filteredEvidence.map((item) => (
                <EvidenceCard
                  key={item.id}
                  item={item}
                  isSelected={selectedEvidence?.id === item.id}
                  onClick={() => setSelectedEvidence(item)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-white/5 bg-[#121418]/30 text-center">
              <Layers className="w-8 h-8 text-[#2a2d35] mb-3" />
              <div className="text-sm font-semibold text-[#626a78]">No evidence matches this filter</div>
              <div className="text-xs text-[#3b4252] mt-1">Try selecting a different category above</div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

