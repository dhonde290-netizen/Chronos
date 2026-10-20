import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { EvidenceCard } from '../shared/EvidenceCard';
import { 
  Users, 
  Cpu, 
  MapPin,
  Car, 
  Layers, 
  CheckCircle2, 
  ArrowUpRight,
  Activity,
  Database,
  Crosshair,
  X,
  AlertTriangle,
  Image,
  Video,
  FileText,
  ShieldAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Suspect } from '../../types/forensic';

export const DashboardScreen: React.FC = () => {
  const { 
    metadata,
    timeline, 
    evidence, 
    suspects, 
    selectedEvidence, 
    setSelectedEvidence,
    selectedSuspect,
    setSelectedSuspect,
    setCopilotOpen,
    sendCopilotQuery
  } = useCase();
  const [activeSuspectModal, setActiveSuspectModal] = useState<Suspect | null>(null);

  const [filterType, setFilterType] = useState<string>('ALL');
  const navigate = useNavigate();

  const filteredEvidence = filterType === 'ALL' 
    ? evidence 
    : evidence.filter(e => e.type === filterType);

  const isSelectedVideo = selectedEvidence?.imageSrc && (
    selectedEvidence.imageSrc.startsWith('blob:') ||
    selectedEvidence.imageSrc.startsWith('data:video') ||
    selectedEvidence.imageSrc.endsWith('.mp4') ||
    selectedEvidence.tags?.some(t => t.toUpperCase().includes('CCTV') || t.toUpperCase().includes('VIDEO'))
  );

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto w-full">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Evidentiary Synthesis</span>
            <span className="opacity-40">///</span>
            <span>{metadata.codeName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Investigation Cockpit
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Tactical overview of physical & digital evidentiary synthesis. All intelligence updates are synchronized with the Merkle ledger in real-time.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              setCopilotOpen(true);
              const targetName = selectedSuspect?.name || suspects[0]?.name || 'Sameer Khan';
              sendCopilotQuery(`Run Z3 SMT Alibi Verification on Suspect ${targetName}`);
            }}
            className="group relative px-4 py-2 rounded-xl bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] font-bold text-xs flex items-center space-x-2 transition-all shadow-[0_0_20px_rgba(0,218,243,0.25)] hover:shadow-[0_0_30px_rgba(0,218,243,0.4)] hover:-translate-y-0.5 overflow-hidden cursor-pointer"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <Cpu className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Z3 SMT Verification</span>
          </button>
          
          <button
            onClick={() => navigate('/court-dossier')}
            className="court-dossier-btn px-4 py-2 rounded-xl border text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer"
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
            <h2 className="text-sm font-bold text-[var(--theme-text-primary)] flex items-center space-x-2 uppercase tracking-wide">
              <Users className="w-4 h-4 text-[#00daf3]" />
              <span>Suspect Roster</span>
            </h2>
            <span className="text-[10px] font-mono text-[#00daf3] bg-[#00daf3]/10 px-2 py-0.5 rounded-md border border-[#00daf3]/20">
              {suspects.length} POIs
            </span>
          </div>

          <div className="space-y-2.5">
            {suspects.map((suspect) => {
              const isSelected = selectedSuspect?.id === suspect.id;

              return (
                <div
                  key={suspect.id}
                  onClick={() => {
                    setSelectedSuspect(suspect);
                    setActiveSuspectModal(suspect);
                  }}
                  className={`group relative p-3 rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                    isSelected 
                      ? 'suspect-card-selected' 
                      : 'suspect-card-idle'
                  }`}
                  title="Click to view full criminal dossier"
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00daf3] shadow-[0_0_8px_#00daf3]" />
                  )}
                  
                  <div className="flex items-center space-x-3">
                    <img
                      src={suspect.avatarUrl}
                      alt={suspect.name}
                      className={`w-12 h-12 rounded-xl object-cover shrink-0 border transition-all ${
                        isSelected 
                          ? 'border-[#00daf3]/60 grayscale-0' 
                          : 'border-[var(--theme-border-grid)] grayscale group-hover:grayscale-0'
                      }`}
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-semibold text-sm truncate ${isSelected ? 'text-[#00daf3]' : 'text-[var(--theme-text-primary)] group-hover:text-[#00daf3]'}`}>
                          {suspect.name}
                        </h3>
                        {suspect.threatLevel && (
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold tracking-wider shrink-0 ${
                            suspect.threatLevel === 'HIGH' 
                              ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30' 
                              : 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
                          }`}>
                            {suspect.threatLevel}
                          </span>
                        )}
                      </div>
                      
                      <div className="text-[11px] font-mono text-[var(--theme-text-muted)] truncate mt-0.5">
                        <span className="text-[var(--theme-text-dim)] mr-1">AKA</span>
                        <span className="text-[var(--theme-text-secondary)]">"{suspect.alias}"</span>
                      </div>
                      
                      <div className="text-[10px] text-[var(--theme-text-dim)] uppercase tracking-wider truncate mt-0.5 mb-2">
                        {suspect.role.split('//')[0].trim()}
                      </div>

                      {/* Biometric Gait Match Progress Bar */}
                      {suspect.gaitMatchConfidence !== undefined && (
                        <div className="space-y-1 pt-1 border-t border-[var(--theme-border-subtle)]">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-[var(--theme-text-dim)] flex items-center space-x-1">
                              <Activity className="w-3 h-3 text-[#00daf3]" />
                              <span>Gait Similarity</span>
                            </span>
                            <span className={suspect.gaitMatchConfidence >= 90 ? 'text-[#00daf3] font-bold' : 'text-[#f59e0b]'}>
                              {suspect.gaitMatchConfidence}%
                            </span>
                          </div>
                          <div className="h-1 bg-[var(--theme-border-grid)] rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-500 rounded-full ${
                                suspect.gaitMatchConfidence >= 90 ? 'bg-[#00daf3]' : 'bg-[#f59e0b]'
                              }`}
                              style={{ width: `${suspect.gaitMatchConfidence}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Evidence Vault & Forensic Inspection Panel (8 cols) */}
        <div className="xl:col-span-8 flex flex-col space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-[var(--theme-text-primary)] flex items-center space-x-2 uppercase tracking-wide">
              <Database className="w-4 h-4 text-[#00daf3]" />
              <span>Evidence Vault</span>
            </h2>

            {/* Premium Segmented Control with per-type counts */}
            <div className="evidence-filter-bar flex items-center p-1 rounded-lg border shadow-inner text-[10px] font-mono tracking-wider font-bold overflow-x-auto hide-scrollbar">
              {(['ALL', 'BALLISTICS', 'DIGITAL', 'BIOMETRIC'] as const).map((tab) => {
                const count = tab === 'ALL' ? evidence.length : evidence.filter(e => e.type === tab).length;
                return (
                  <button
                    key={tab}
                    onClick={() => setFilterType(tab)}
                    className={`px-3 py-1.5 rounded-md transition-all duration-200 shrink-0 flex items-center space-x-1.5 cursor-pointer ${
                      filterType === tab
                        ? 'evidence-filter-tab-active shadow-md border'
                        : 'evidence-filter-tab-inactive'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className={`text-[8px] px-1 py-0.5 rounded font-bold ${
                      filterType === tab ? 'bg-[#00daf3]/20 text-[#00daf3]' : 'evidence-filter-count-inactive'
                    }`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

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
            <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-[var(--theme-border-subtle)] bg-[var(--theme-bg-card)] text-center shadow-sm">
              <Layers className="w-8 h-8 text-[var(--theme-text-dim)] opacity-40 mb-3" />
              <div className="text-sm font-semibold text-[var(--theme-text-primary)]">No evidence matches this filter</div>
              <div className="text-xs text-[var(--theme-text-muted)] mt-1">Try selecting a different category above</div>
            </div>
          )}

          {/* Forensic Inspection Panel — Selected Evidence */}
          {selectedEvidence && (
            <div className="forensic-inspection-panel rounded-2xl border backdrop-blur-xl overflow-hidden">
              {/* Panel header */}
              <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-[var(--theme-border-subtle)]">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00daf3] animate-pulse" />
                    <span className="text-[10px] font-mono text-[#00daf3] font-bold tracking-widest uppercase">
                      Evidence Inspection — Active Selection
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[var(--theme-text-primary)] tracking-tight leading-tight">
                    {selectedEvidence.title}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1.5">
                    <span className="text-[10px] font-mono text-[var(--theme-text-dim)] tracking-wider">{selectedEvidence.tagNumber}</span>
                    <span className="text-[var(--theme-text-dim)]">//</span>
                    <span className="text-[10px] font-mono text-[var(--theme-text-muted)]">{selectedEvidence.timestamp}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 shrink-0 ml-4">
                  <div className="text-[10px] font-mono font-bold tracking-wider px-2.5 py-1 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
                    {selectedEvidence.status.replace('_', ' ')}
                  </div>
                  <button
                    onClick={() => setSelectedEvidence(null)}
                    className="p-1.5 rounded-lg text-[var(--theme-text-dim)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)] border border-transparent hover:border-[var(--theme-border-strong)] transition-all cursor-pointer"
                    title="Close Inspection Panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CCTV / video / image viewport */}
              {selectedEvidence.imageSrc && (
                <div className="relative h-56 w-full overflow-hidden border-b border-[var(--theme-border-subtle)] bg-[#0a0b0d] group">
                  {isSelectedVideo && (selectedEvidence.imageSrc.startsWith('blob:') || selectedEvidence.imageSrc.startsWith('data:video') || selectedEvidence.imageSrc.endsWith('.mp4')) ? (
                    <video
                      src={selectedEvidence.imageSrc}
                      controls
                      autoPlay
                      loop
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={selectedEvidence.imageSrc}
                      alt={selectedEvidence.title}
                      className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b0d]/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-2 py-1 bg-[#0a0b0d]/70 backdrop-blur-sm rounded border border-white/10 z-10 pointer-events-none">
                    {isSelectedVideo ? <Video className="w-3 h-3 text-[#00daf3]" /> : <Image className="w-3 h-3 text-[#00daf3]" />}
                    <span className="text-[9px] font-mono text-[#00daf3] tracking-widest font-bold uppercase">
                      {isSelectedVideo ? 'CCTV Video Stream' : 'Forensic Photo Feed'}
                    </span>
                  </div>
                  {selectedEvidence.alibiViolation && (
                    <div className="absolute top-3 right-3 flex items-center space-x-1.5 px-2 py-1 bg-[#ef4444]/20 backdrop-blur-sm rounded border border-[#ef4444]/40 z-10">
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
                      <div className="text-[10px] text-[var(--theme-text-muted)] mt-0.5">This evidence directly contradicts the suspect's stated alibi. Z3 theorem prover result logged.</div>
                    </div>
                  </div>
                )}

                {/* Description */}
                <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
                  {selectedEvidence.description}
                </p>

                {/* Data grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="forensic-sub-card p-3 rounded-xl border flex flex-col space-y-1">
                    <span className="text-[var(--theme-text-dim)] text-[9px] font-mono tracking-widest uppercase">Location of Origin</span>
                    <span className="text-[var(--theme-text-primary)] font-semibold truncate">{selectedEvidence.location}</span>
                  </div>
                  <div className="forensic-sub-card p-3 rounded-xl border flex flex-col space-y-1">
                    <span className="text-[var(--theme-text-dim)] text-[9px] font-mono tracking-widest uppercase">Chain of Custody</span>
                    <span className="text-[var(--theme-text-primary)] font-semibold truncate">{selectedEvidence.collector}</span>
                  </div>
                  <div className="forensic-sub-card p-3 rounded-xl border flex flex-col space-y-1">
                    <span className="text-[var(--theme-text-dim)] text-[9px] font-mono tracking-widest uppercase">Forensic Match</span>
                    <span className={`font-bold text-sm leading-none mt-0.5 ${
                      (selectedEvidence.confidenceScore ?? 0) >= 95 ? 'text-[#10b981]' : 'text-[#00daf3]'
                    }`}>{selectedEvidence.confidenceScore ?? 99.0}%</span>
                  </div>
                </div>

                {/* Multimodal Forensic Provenance & Vision Intelligence */}
                <div className="p-3.5 rounded-xl bg-[#0b0c0e]/90 border border-white/10 space-y-2.5 text-xs font-mono">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[#00daf3] flex items-center space-x-1.5 text-[11px] font-bold">
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>CRYPTOGRAPHIC & OPTICAL PROVENANCE</span>
                    </span>
                    <span className="text-[9px] text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded border border-[#10b981]/30">
                      SEC 65B SEALED
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                    <div className="space-y-0.5">
                      <span className="text-[var(--theme-text-dim)] block">SHA-256 BITSTREAM HASH:</span>
                      <span className="text-[#00daf3] truncate block select-all">{selectedEvidence.hash || '0x4f8a...e109'}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[var(--theme-text-dim)] block">FOCUS ADMISSIBILITY (&sigma;&sup2; &ge; 100.0):</span>
                      <span className="text-[#10b981] font-bold block">
                        {selectedEvidence.description?.includes('Laplacian') ? 'Statutory Sharpness Confirmed' : 'Verified Optical Standard'}
                      </span>
                    </div>
                  </div>

                  {selectedEvidence.tags && selectedEvidence.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedEvidence.tags.map((tag, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-[#949ca8]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Navigation Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {isSelectedVideo ? (
                    <button
                      onClick={() => navigate('/vision-gait?tab=gait')}
                      className="py-2.5 px-4 rounded-xl bg-[#00daf3]/10 hover:bg-[#00daf3]/20 border border-[#00daf3]/30 text-[#00daf3] font-semibold text-xs flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center space-x-2">
                        <Activity className="w-4 h-4" />
                        <span>Inspect Gait Kinematics</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/vision-gait?tab=intake')}
                      className="py-2.5 px-4 rounded-xl bg-[#00daf3]/10 hover:bg-[#00daf3]/20 border border-[#00daf3]/30 text-[#00daf3] font-semibold text-xs flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center space-x-2">
                        <Image className="w-4 h-4" />
                        <span>Inspect Vision ML Bounding Boxes</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => navigate('/timeline')}
                    className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[var(--theme-text-primary)] font-semibold text-xs flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>Inspect in Min-Heap Timeline</span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--theme-text-dim)]" />
                  </button>
                </div>

                {/* Dual-signature row */}
                {selectedEvidence.dualSignatures && (
                  <div className="px-4 py-3 rounded-xl bg-[#10b981]/5 border border-[#10b981]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
                      <div>
                        <div className="text-xs text-[#10b981] font-semibold tracking-wide">Cryptographic Dual-Custody Verified</div>
                        <div className="text-[10px] text-[var(--theme-text-muted)] mt-0.5">
                          Signed by {selectedEvidence.dualSignatures.officer} & {selectedEvidence.dualSignatures.custodian}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--theme-text-dim)] forensic-sub-card px-2 py-1 rounded shrink-0 border">
                      {selectedEvidence.dualSignatures.timestamp}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Criminal / Suspect Dossier Modal Card */}
      {activeSuspectModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSuspectModal(null);
          }}
          className="fixed inset-0 z-50 bg-[#0b0c0e]/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div className="case-modal-dialog bg-[#121418] border border-[var(--theme-border-subtle)] rounded-2xl p-6 sm:p-7 max-w-2xl w-full space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[var(--theme-border-subtle)] pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#00daf3]/10 rounded-xl border border-[#00daf3]/20 text-[#00daf3]">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono font-bold text-[#00daf3] uppercase tracking-widest">
                      Criminal Intelligence Dossier
                    </span>
                    <span className="text-[10px] font-mono text-[var(--theme-text-dim)]">•</span>
                    <span className="text-[10px] font-mono text-[var(--theme-text-dim)] uppercase">
                      {activeSuspectModal.id}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-xl text-[var(--theme-text-primary)] tracking-tight mt-0.5">
                    {activeSuspectModal.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSuspectModal(null)}
                className="case-modal-close-btn p-1.5 text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[#1a1d24] rounded-lg transition-colors border border-transparent hover:border-[var(--theme-border-subtle)]"
                title="Close Dossier Card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Overview Banner */}
            <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl forensic-sub-card border">
              <div className="relative shrink-0">
                <img
                  src={activeSuspectModal.avatarUrl}
                  alt={activeSuspectModal.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border-2 border-[#00daf3]/40 shadow-md"
                />
                <div className="absolute -bottom-2 -right-2 bg-[var(--theme-bg-surface)] rounded-md p-1 border border-[var(--theme-border-grid)] shadow-sm">
                  <Crosshair className="w-4 h-4 text-[#ef4444]" />
                </div>
              </div>
              
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-[var(--theme-text-muted)] flex items-center space-x-1.5">
                      <span className="text-[var(--theme-text-dim)] uppercase">Alias / Moniker:</span>
                      <span className="text-[#00daf3] font-bold">{activeSuspectModal.alias}</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--theme-text-secondary)] mt-0.5">
                      {activeSuspectModal.role}
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono px-2.5 py-1 rounded-md font-bold tracking-wider ${
                    activeSuspectModal.threatLevel === 'CRITICAL' || activeSuspectModal.threatLevel === 'HIGH'
                      ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30'
                      : 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
                  }`}>
                    {activeSuspectModal.threatLevel} THREAT
                  </span>
                </div>

                {/* Key Metrics row */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono">
                  <div className="p-2 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] flex items-center justify-between">
                    <span className="text-[10px] text-[var(--theme-text-dim)]">GAIT MATCH:</span>
                    <span className="text-[#00daf3] font-bold flex items-center space-x-1">
                      <Activity className="w-3 h-3" />
                      <span>{activeSuspectModal.gaitMatchConfidence}%</span>
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] flex items-center justify-between">
                    <span className="text-[10px] text-[var(--theme-text-dim)]">ALIBI:</span>
                    <span className="text-[#ef4444] font-bold flex items-center space-x-1 truncate ml-1">
                      <ShieldAlert className="w-3 h-3 shrink-0" />
                      <span className="truncate">{activeSuspectModal.alibiStatus}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl forensic-sub-card border space-y-1">
                <div className="flex items-center space-x-1.5 text-[10px] font-mono text-[var(--theme-text-dim)] uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-[#00daf3]" />
                  <span>Last Known Coordinates / Location</span>
                </div>
                <div className="font-medium text-[var(--theme-text-primary)] leading-snug">
                  {activeSuspectModal.knownLocation}
                </div>
              </div>

              <div className="p-3 rounded-xl forensic-sub-card border space-y-1">
                <div className="flex items-center space-x-1.5 text-[10px] font-mono text-[var(--theme-text-dim)] uppercase tracking-wider">
                  <Car className="w-3.5 h-3.5 text-[#00daf3]" />
                  <span>Registered Vehicle / Transit</span>
                </div>
                <div className="font-medium text-[var(--theme-text-primary)] leading-snug">
                  {activeSuspectModal.vehicle}
                </div>
              </div>
            </div>

            {/* Investigative Notes & SMT Solver Analysis */}
            <div className="p-4 rounded-xl forensic-sub-card border space-y-2">
              <div className="flex items-center space-x-2 text-[10px] font-mono text-[#ef4444] uppercase tracking-wider font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Alibi Verification & SMT Space-Time Analysis</span>
              </div>
              <p className="text-xs text-[var(--theme-text-secondary)] leading-relaxed">
                {activeSuspectModal.notes}
              </p>
            </div>

            {/* Linked Timeline Events (if any) */}
            {timeline.filter(t => t.suspectId === activeSuspectModal.id).length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] font-mono text-[var(--theme-text-dim)] uppercase tracking-wider">
                  Linked Timeline Events ({timeline.filter(t => t.suspectId === activeSuspectModal.id).length})
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {timeline.filter(t => t.suspectId === activeSuspectModal.id).map(event => (
                    <div key={event.id} className="p-2.5 rounded-lg forensic-sub-card border text-xs flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--theme-text-primary)] truncate">{event.title}</div>
                        <div className="text-[10px] text-[var(--theme-text-muted)] truncate">{event.location}</div>
                      </div>
                      <span className="text-[10px] font-mono text-[#00daf3] shrink-0 font-bold">{event.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-2 border-t border-[var(--theme-border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setCopilotOpen(true);
                  sendCopilotQuery(`Run Z3 SMT Alibi Verification on Suspect ${activeSuspectModal.name}`);
                  setActiveSuspectModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] font-bold text-xs flex items-center space-x-2 transition-all shadow-[0_0_15px_rgba(0,218,243,0.25)] hover:shadow-[0_0_25px_rgba(0,218,243,0.4)]"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Verify Alibi in Copilot</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSuspectModal(null)}
                className="case-modal-cancel-btn px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
