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
  Crosshair, 
  X, 
  AlertTriangle, 
  Image, 
  Video, 
  ShieldAlert,
  Clock,
  Filter,
  ChevronDown,
  Shield,
  Plus,
  Pencil,
  Trash2,
  Save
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
    sendCopilotQuery,
    addSuspect,
    updateSuspect,
    deleteSuspect
  } = useCase();
  const [activeSuspectModal, setActiveSuspectModal] = useState<Suspect | null>(null);
  const [suspectDraft, setSuspectDraft] = useState<Suspect | null>(null);
  const [suspectFormError, setSuspectFormError] = useState('');
  const [suspectSaving, setSuspectSaving] = useState(false);

  const [filterType, setFilterType] = useState<string>('ALL');
  const navigate = useNavigate();

  const DEFAULT_AVATAR = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80";

  const openSuspectForm = (suspect?: Suspect) => {
    setSuspectFormError('');
    setSuspectDraft(suspect ? { ...suspect } : {
      id: `POI-${crypto.randomUUID()}`, name: '', alias: '', role: 'Person of Interest',
      threatLevel: 'ELEVATED', gaitMatchConfidence: 75, alibiStatus: 'VERIFYING',
      avatarUrl: DEFAULT_AVATAR, knownLocation: '', vehicle: '', notes: ''
    });
  };

  const saveSuspectDraft = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!suspectDraft?.name.trim()) { setSuspectFormError('Enter a name before saving this person of interest.'); return; }
    setSuspectSaving(true);
    setSuspectFormError('');
    try {
      const normalized: Suspect = { 
        ...suspectDraft, 
        name: suspectDraft.name.trim(),
        avatarUrl: suspectDraft.avatarUrl?.trim() || DEFAULT_AVATAR
      };
      if (suspects.some(item => item.id === normalized.id)) await updateSuspect(normalized);
      else await addSuspect(normalized);
      setActiveSuspectModal(normalized);
      setSuspectDraft(null);
    } catch (error) {
      setSuspectFormError(error instanceof Error ? error.message : 'Could not save this person to the case.');
    } finally { setSuspectSaving(false); }
  };

  const removeSuspect = async (suspect: Suspect) => {
    if (!window.confirm(`Remove ${suspect.name} from ${metadata.caseId}? This deletes the suspect profile from the case database.`)) return;
    try { await deleteSuspect(suspect.id); setActiveSuspectModal(null); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Could not delete this person from the case.'); }
  };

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
    <div className="flex-1 bg-transparent p-3 sm:p-5 md:p-6 lg:p-8 space-y-4 sm:space-y-6 w-full">
      
      {/* Top Pill Capsule Bar */}
      <div className="capsule-panel p-3.5 sm:p-5 md:p-6 space-y-3 sm:space-y-4">
        {/* Row 1: Telemetry & Coordinate Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 sm:gap-3">
          {/* Location Origin Pill */}
          <div className="pill-chip px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center space-x-2 text-[11px] sm:text-xs font-mono">
            <MapPin className="w-3.5 h-3.5 text-[#00daf3] shrink-0" />
            <span className="text-[#f0f2f5] font-semibold">BKC MUMBAI (VAULT)</span>
          </div>

          {/* Transfer/Correlation Switch Pill Button */}
          <button
            type="button"
            title="Correlation Direction"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#181b22] border border-white/10 flex items-center justify-center text-[#00daf3] hover:scale-105 active:scale-95 transition-all shadow-sm shrink-0"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          {/* Crime Scene / Target Sector Pill */}
          <div className="pill-chip px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center space-x-2 text-[11px] sm:text-xs font-mono">
            <Crosshair className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />
            <span className="text-[#f0f2f5] font-semibold">{metadata.caseId} // SUB-LEVEL 2</span>
          </div>

          {/* Incident Timeline Date Pill */}
          <div className="pill-chip px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center space-x-2 text-[11px] sm:text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-[#949ca8] shrink-0" />
            <span className="text-[#f0f2f5] font-semibold">14 OCT 2026 // 02:45 UTC</span>
          </div>

          {/* Lead Investigator Pill */}
          <div className="pill-chip px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center space-x-2 text-[11px] sm:text-xs font-mono">
            <Users className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
            <span className="text-[#f0f2f5] font-semibold">{suspects.length} POIs ON FILE</span>
          </div>
        </div>

        {/* Row 2: Segmented Pill Category Selector + Action Pill */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          {/* Segmented Pill Selector with smooth horizontal scroll for small screens */}
          <div className="segmented-pill-bar flex items-center text-xs font-mono font-bold tracking-wider overflow-x-auto max-w-full no-scrollbar flex-nowrap shrink-0">
            {(['ALL', 'BALLISTICS', 'DIGITAL', 'BIOMETRIC'] as const).map((tab) => {
              const count = tab === 'ALL' ? evidence.length : evidence.filter(e => e.type === tab).length;
              const isActive = filterType === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterType(tab)}
                  className={`px-3 sm:px-4 py-2 transition-all cursor-pointer whitespace-nowrap ${
                    isActive ? 'segmented-pill-item-active' : 'segmented-pill-item-idle'
                  }`}
                >
                  <span>{tab}</span>
                  <span className="ml-1.5 opacity-70 text-[10px]">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* SMT Status Pill */}
            <div className="pill-chip px-3 sm:px-4 py-2 flex items-center space-x-2 text-xs font-mono text-[#949ca8]">
              <Cpu className="w-3.5 h-3.5 text-[#00daf3]" />
              <span className="font-semibold text-[#f0f2f5]">Z3 SMT VERIFIED</span>
            </div>

            {/* Amber / Gold Search Action Pill Button */}
            <button
              type="button"
              onClick={() => {
                setCopilotOpen(true);
                sendCopilotQuery('Synthesize all active crime scene evidence and run Z3 SMT alibi audit');
              }}
              className="pill-btn-amber px-4 sm:px-6 py-2.5 text-xs flex items-center space-x-2 font-mono uppercase tracking-wider cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>SEARCH / AUDIT</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
        
        {/* Left Column: Suspect Roster (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-[var(--theme-text-primary)] flex items-center space-x-2 uppercase tracking-wider font-mono">
              <Users className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span>Suspect Roster</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-[#f59e0b] bg-[#f59e0b]/10 px-2.5 py-0.5 rounded-full border border-[#f59e0b]/30 font-bold">{suspects.length} POIs</span>
              <button type="button" onClick={() => openSuspectForm()} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00daf3] px-3 py-1.5 text-[10px] font-bold text-[#05282e] hover:bg-[#00b5cc]"><Plus className="h-3.5 w-3.5" /> Add Suspect</button>
            </div>
          </div>

          <div className="space-y-3">
            {suspects.length === 0 && <div className="rounded-2xl border border-dashed border-[var(--theme-border-subtle)] p-5 text-center text-xs text-[var(--theme-text-muted)]">No suspects are linked to this case yet. Add a person of interest to keep their profile in this case folder.</div>}
            {suspects.map((suspect) => {
              const isSelected = selectedSuspect?.id === suspect.id;

              return (
                <div
                  key={suspect.id}
                  onClick={() => {
                    setSelectedSuspect(suspect);
                    setActiveSuspectModal(suspect);
                  }}
                  className={`group relative p-4 rounded-2xl border transition-all duration-300 ease-out cursor-pointer overflow-hidden hover-lift active:scale-[0.99] ${
                    isSelected 
                      ? 'suspect-card-selected' 
                      : 'suspect-card-idle'
                  }`}
                  title="Click to view full criminal dossier"
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#00daf3] shadow-[0_0_10px_#00daf3]" />
                  )}
                  
                  <div className="flex items-center space-x-3.5">
                    {/* Round Avatar with golden ring like the screenshot */}
                    <img
                      src={suspect.avatarUrl || DEFAULT_AVATAR}
                      alt={suspect.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
                      }}
                      className={`w-13 h-13 rounded-full object-cover shrink-0 p-0.5 border-2 transition-all ${
                        isSelected 
                          ? 'border-[#00daf3] shadow-[0_0_12px_rgba(0,218,243,0.3)] grayscale-0' 
                          : 'border-[#f59e0b]/60 grayscale group-hover:grayscale-0'
                      }`}
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className={`font-bold text-sm truncate ${isSelected ? 'text-[#00daf3]' : 'text-[var(--theme-text-primary)] group-hover:text-[#00daf3]'}`}>
                          {suspect.name}
                        </h3>
                        {suspect.threatLevel && (
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold tracking-wider shrink-0 ${
                            suspect.threatLevel === 'HIGH' 
                              ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30' 
                              : 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
                          }`}>
                            {suspect.threatLevel}
                          </span>
                        )}
                      </div>
                      
                      <div className="text-[11px] font-mono text-[var(--theme-text-muted)] truncate">
                        <span className="text-[var(--theme-text-dim)] mr-1">AKA</span>
                        <span className="text-[var(--theme-text-secondary)] font-semibold">"{suspect.alias}"</span>
                      </div>
                      
                      <div className="text-[10px] text-[var(--theme-text-dim)] uppercase tracking-wider truncate mt-0.5">
                        {suspect.role.split('//')[0].trim()}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Evidence Vault & Forensic Inspection Panel (8 cols) */}
        <div className="xl:col-span-8 flex flex-col space-y-5">
          
          {/* Results Header (Referenced directly from Screenshot: RESULT (25) + Pill Filter Buttons) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--theme-text-muted)]">
                RESULT
              </span>
              <span className="text-sm font-mono font-extrabold text-[var(--theme-text-primary)]">
                ({filteredEvidence.length})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterType('ALL')}
                className="pill-chip px-3.5 py-1.5 text-[11px] font-mono font-semibold flex items-center space-x-1.5 text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] cursor-pointer"
              >
                <Filter className="w-3 h-3 text-[#00daf3]" />
                <span>FILTER</span>
              </button>

              <div className="pill-chip px-3.5 py-1.5 text-[11px] font-mono font-semibold flex items-center space-x-1.5 text-[var(--theme-text-muted)]">
                <Shield className="w-3 h-3 text-[#10b981]" />
                <span>COURT ADMISSIBLE</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </div>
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
              <div className="text-sm font-semibold text-[var(--theme-text-primary)]">
                {evidence.length === 0 ? 'No evidence records are linked to this case' : 'No evidence matches this filter'}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)] mt-1">
                {evidence.length === 0 ? `No evidence is stored for ${metadata.caseId} in the connected database.` : 'Try selecting a different category above'}
              </div>
            </div>
          )}

          {/* Forensic Inspection Panel — Selected Evidence */}
          {selectedEvidence && (
            <div className="capsule-panel rounded-3xl overflow-hidden border border-white/10 shadow-xl animate-slide-up">
              {/* Panel header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 px-4 sm:px-6 pt-5 sm:pt-6 pb-4 border-b border-white/5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="pill-chip px-2.5 py-0.5 text-[10px] font-mono text-[var(--theme-text-dim)] tracking-wider">
                      {selectedEvidence.tagNumber}
                    </span>
                    <span className="text-[var(--theme-text-dim)]">//</span>
                    <span className="text-[10px] font-mono text-[var(--theme-text-muted)]">
                      {selectedEvidence.timestamp}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[var(--theme-text-primary)] tracking-tight leading-tight">
                    {selectedEvidence.title}
                  </h3>
                </div>
                <div className="flex items-center space-x-2 shrink-0 sm:ml-4 self-end sm:self-auto">
                  <div className="text-[10px] font-mono font-bold tracking-wider px-3 py-1 rounded-full bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
                    {selectedEvidence.status.replace('_', ' ')}
                  </div>
                  <button
                    onClick={() => setSelectedEvidence(null)}
                    className="w-8 h-8 rounded-full text-[var(--theme-text-dim)] hover:text-[var(--theme-text-primary)] hover:bg-white/10 flex items-center justify-center border border-white/10 transition-all cursor-pointer"
                    title="Close Inspection Panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CCTV / video / image viewport */}
              {selectedEvidence.imageSrc && (
                <div className="relative h-56 w-full overflow-hidden border-b border-white/10 bg-[#0a0b0d] group">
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
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-3 py-1 bg-[#0a0b0d]/80 backdrop-blur-md rounded-full border border-white/10 z-10 pointer-events-none">
                    {isSelectedVideo ? <Video className="w-3 h-3 text-[#00daf3]" /> : <Image className="w-3 h-3 text-[#00daf3]" />}
                    <span className="text-[9px] font-mono text-[#00daf3] tracking-widest font-bold uppercase">
                      {isSelectedVideo ? 'CCTV Video' : 'Forensic Photo'}
                    </span>
                  </div>
                  {selectedEvidence.alibiViolation && (
                    <div className="absolute top-3 right-3 flex items-center space-x-1.5 px-3 py-1 bg-[#ef4444]/20 backdrop-blur-md rounded-full border border-[#ef4444]/40 z-10">
                      <AlertTriangle className="w-3 h-3 text-[#ef4444]" />
                      <span className="text-[9px] font-mono text-[#ef4444] tracking-widest font-bold uppercase">Alibi Conflict</span>
                    </div>
                  )}
                </div>
              )}

              <div className="p-5 sm:p-6 space-y-4">
                {/* Alibi contradiction callout (non-image evidence) */}
                {selectedEvidence.alibiViolation && !selectedEvidence.imageSrc && (
                  <div className="flex items-center space-x-3 px-4 py-3 rounded-2xl bg-[#ef4444]/10 border border-[#ef4444]/30">
                    <AlertTriangle className="w-4 h-4 text-[#ef4444] shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#ef4444] tracking-wide">Alibi Contradiction Detected</div>
                      <div className="text-[10px] text-[var(--theme-text-muted)] mt-0.5">This evidence directly contradicts the stated alibi.</div>
                    </div>
                  </div>
                )}

                {/* Description */}
                <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
                  {selectedEvidence.description}
                </p>

                {/* Metadata: Location & Custody */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col space-y-1">
                    <span className="text-[var(--theme-text-dim)] text-[9px] font-mono tracking-widest uppercase">Location of Origin</span>
                    <span className="text-[var(--theme-text-primary)] font-semibold truncate">{selectedEvidence.location}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col space-y-1">
                    <span className="text-[var(--theme-text-dim)] text-[9px] font-mono tracking-widest uppercase">Chain of Custody</span>
                    <span className="text-[var(--theme-text-primary)] font-semibold truncate">{selectedEvidence.collector}</span>
                  </div>
                </div>

                {/* Cryptographic Hash Seal & Tags */}
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono">
                    <span className="text-[var(--theme-text-dim)] font-medium text-[9px] tracking-wider uppercase">SHA-256 Bitstream Hash</span>
                    <span className="text-[var(--theme-text-primary)] font-semibold select-all font-mono text-[10px] break-all sm:break-normal">
                      {selectedEvidence.hash || '0x4f8a9e21b7c3d4e5f6...'}
                    </span>
                  </div>

                  {selectedEvidence.tags && selectedEvidence.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/5">
                      {selectedEvidence.tags.map((tag, idx) => (
                        <span key={idx} className="pill-chip px-2.5 py-0.5 text-[9px] font-mono text-[var(--theme-text-dim)]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dual-Custody Verification */}
                {selectedEvidence.dualSignatures && (
                  <div className="px-4 py-2.5 rounded-2xl bg-[#10b981]/5 border border-[#10b981]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
                      <span className="text-[11px] text-[#10b981] font-semibold">Dual-Custody Verified</span>
                      <span className="text-[var(--theme-text-dim)] text-[10px] hidden sm:inline">&bull;</span>
                      <span className="text-[10px] text-[var(--theme-text-muted)] truncate">
                        Signed by {selectedEvidence.dualSignatures.officer} &amp; {selectedEvidence.dualSignatures.custodian}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--theme-text-dim)] shrink-0">
                      {selectedEvidence.dualSignatures.timestamp}
                    </span>
                  </div>
                )}

                {/* Navigation Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {isSelectedVideo ? (
                    <button
                      onClick={() => navigate('/vision-gait?tab=gait')}
                      className="pill-btn-primary py-2.5 px-4 text-xs flex items-center justify-between cursor-pointer font-mono"
                    >
                      <span className="flex items-center space-x-2">
                        <Activity className="w-4 h-4" />
                        <span>Gait Analysis</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/vision-gait?tab=intake')}
                      className="pill-btn-primary py-2.5 px-4 text-xs flex items-center justify-between cursor-pointer font-mono"
                    >
                      <span className="flex items-center space-x-2">
                        <Image className="w-4 h-4" />
                        <span>Vision Analysis</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => navigate('/timeline')}
                    className="pill-chip py-2.5 px-4 text-[var(--theme-text-primary)] font-semibold text-xs flex items-center justify-between hover:bg-white/10 transition-colors cursor-pointer font-mono"
                  >
                    <span>Timeline View</span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--theme-text-dim)]" />
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Criminal / Suspect Dossier Modal Card (Updated to Capsule Panel & Screenshot Pill Style) */}
      {activeSuspectModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSuspectModal(null);
          }}
          className="fixed inset-0 z-50 bg-[#0b0c0e]/80 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="case-modal-dialog capsule-panel rounded-3xl p-4 sm:p-6 md:p-7 max-w-2xl w-full space-y-4 sm:space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] max-h-[85vh] max-h-[85dvh] overflow-y-auto animate-scale-in smooth-scroll border border-white/10">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#00daf3]/10 rounded-full border border-[#00daf3]/20 text-[#00daf3]">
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
                className="w-8 h-8 rounded-full text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-white/10 flex items-center justify-center border border-white/10 transition-colors"
                title="Close Dossier Card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Overview Banner (With Round Avatar & Golden Ring from Screenshot) */}
            <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="relative shrink-0">
                <img
                  src={activeSuspectModal.avatarUrl || DEFAULT_AVATAR}
                  alt={activeSuspectModal.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
                  }}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-[#f59e0b] p-0.5 shadow-md"
                />
                <div className="absolute -bottom-1 -right-1 bg-[var(--theme-bg-surface)] rounded-full p-1.5 border border-[#f59e0b]/40 shadow-sm">
                  <Crosshair className="w-3.5 h-3.5 text-[#ef4444]" />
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
                  <span className={`text-[10px] font-mono px-3 py-1 rounded-full font-bold tracking-wider ${
                    activeSuspectModal.threatLevel === 'CRITICAL' || activeSuspectModal.threatLevel === 'HIGH'
                      ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30'
                      : 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
                  }`}>
                    {activeSuspectModal.threatLevel} THREAT
                  </span>
                </div>

                {/* Key Metrics row */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono">
                  <div className="p-2 rounded-xl bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] flex items-center justify-between">
                    <span className="text-[10px] text-[var(--theme-text-dim)]">GAIT MATCH:</span>
                    <span className="text-[#00daf3] font-bold flex items-center space-x-1">
                      <Activity className="w-3 h-3" />
                      <span>{activeSuspectModal.gaitMatchConfidence}%</span>
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] flex items-center justify-between">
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
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center space-x-1.5 text-[10px] font-mono text-[var(--theme-text-dim)] uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-[#00daf3]" />
                  <span>Last Known Coordinates / Location</span>
                </div>
                <div className="font-medium text-[var(--theme-text-primary)] leading-snug">
                  {activeSuspectModal.knownLocation}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center space-x-1.5 text-[10px] font-mono text-[var(--theme-text-dim)] uppercase tracking-wider">
                  <Car className="w-3.5 h-3.5 text-[#00daf3]" />
                  <span>Registered Vehicle / Transit</span>
                </div>
                <div className="font-medium text-[var(--theme-text-primary)] leading-snug">
                  {activeSuspectModal.vehicle}
                </div>
              </div>
            </div>

            {/* Investigative Notes & SMT Solver Analysis with Dashed Separator */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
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
                    <div key={event.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs flex items-center justify-between gap-2">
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

            {/* Modal Actions with Pill Buttons */}
            <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => openSuspectForm(activeSuspectModal)} className="pill-chip px-4 py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer font-mono"><Pencil className="w-3.5 h-3.5" />Edit Profile</button>
                <button type="button" onClick={() => void removeSuspect(activeSuspectModal)} className="rounded-xl border border-red-500/30 px-4 py-2.5 text-xs text-red-500 flex items-center justify-center gap-2 cursor-pointer font-mono hover:bg-red-500/10"><Trash2 className="w-3.5 h-3.5" />Delete</button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCopilotOpen(true);
                  sendCopilotQuery(`Run Z3 SMT Alibi Verification on Suspect ${activeSuspectModal.name}`);
                  setActiveSuspectModal(null);
                }}
                className="pill-btn-primary px-5 py-2.5 text-xs flex items-center justify-center space-x-2 cursor-pointer font-mono"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Verify Alibi in Copilot</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSuspectModal(null)}
                className="pill-chip px-5 py-2.5 text-xs font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] cursor-pointer text-center"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {suspectDraft && (
        <div
          className="fixed inset-0 z-[60] bg-[#0b0c0e]/80 backdrop-blur-lg flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-fade-in"
          onMouseDown={e => { if (e.target === e.currentTarget && !suspectSaving) setSuspectDraft(null); }}
        >
          <form
            onSubmit={saveSuspectDraft}
            className="w-full max-w-2xl max-h-[85vh] sm:max-h-[82vh] flex flex-col rounded-3xl border border-white/10 bg-[var(--theme-bg-surface)] shadow-2xl overflow-hidden animate-scale-in"
          >
            {/* Pinned Card Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--theme-border-subtle)] shrink-0 bg-[var(--theme-bg-surface)]">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#00daf3]">
                  {suspects.some(item => item.id === suspectDraft.id) ? 'Update case person' : 'Add to case folder'}
                </div>
                <h2 className="mt-0.5 text-lg sm:text-xl font-bold text-[var(--theme-text-primary)]">
                  Suspect / Person of Interest
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSuspectDraft(null)}
                className="rounded-full p-2 text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-white/10 transition-colors"
                aria-label="Close form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Form Body - Keeps all inputs safely inside the card */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-3.5 smooth-scroll">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {([
                  ['name', 'Name'],
                  ['alias', 'Alias / moniker'],
                  ['role', 'Role / relationship'],
                  ['knownLocation', 'Last known location'],
                  ['vehicle', 'Vehicle / transit'],
                  ['avatarUrl', 'Photo URL']
                ] as const).map(([key, label]) => (
                  <label key={key} className="block text-[10px] font-mono uppercase tracking-wider text-[var(--theme-text-muted)]">
                    {label}
                    <input
                      value={suspectDraft[key]}
                      onChange={e => setSuspectDraft({ ...suspectDraft, [key]: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[var(--theme-border-subtle)] bg-white/5 px-3 py-2 text-sm normal-case tracking-normal text-[var(--theme-text-primary)] outline-none focus:border-[#00daf3]"
                    />
                  </label>
                ))}
              </div>

              {/* Status & Confidence row (3 columns to preserve vertical space) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--theme-text-muted)]">
                  Threat level
                  <select
                    value={suspectDraft.threatLevel}
                    onChange={e => setSuspectDraft({ ...suspectDraft, threatLevel: e.target.value as Suspect['threatLevel'] })}
                    className="mt-1 w-full rounded-xl border border-[var(--theme-border-subtle)] bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#00daf3]"
                  >
                    <option>CRITICAL</option>
                    <option>HIGH</option>
                    <option>ELEVATED</option>
                    <option>LOW</option>
                  </select>
                </label>

                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--theme-text-muted)]">
                  Alibi status
                  <select
                    value={suspectDraft.alibiStatus}
                    onChange={e => setSuspectDraft({ ...suspectDraft, alibiStatus: e.target.value as Suspect['alibiStatus'] })}
                    className="mt-1 w-full rounded-xl border border-[var(--theme-border-subtle)] bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#00daf3]"
                  >
                    <option>VERIFYING</option>
                    <option>CONTRADICTED</option>
                    <option>BUSTED_SMT</option>
                    <option>CORROBORATED</option>
                  </select>
                </label>

                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--theme-text-muted)]">
                  Gait match confidence (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={suspectDraft.gaitMatchConfidence}
                    onChange={e => setSuspectDraft({ ...suspectDraft, gaitMatchConfidence: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-[var(--theme-border-subtle)] bg-white/5 px-3 py-2 text-sm text-[var(--theme-text-primary)] outline-none focus:border-[#00daf3]"
                  />
                </label>
              </div>

              <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--theme-text-muted)]">
                Investigative notes
                <textarea
                  rows={2}
                  value={suspectDraft.notes}
                  onChange={e => setSuspectDraft({ ...suspectDraft, notes: e.target.value })}
                  placeholder="Record preliminary observations, witness cross-references, or forensic leads..."
                  className="mt-1 w-full rounded-xl border border-[var(--theme-border-subtle)] bg-white/5 px-3 py-2 text-sm normal-case tracking-normal text-[var(--theme-text-primary)] outline-none focus:border-[#00daf3] resize-none"
                />
              </label>

              {suspectFormError && (
                <p className="text-xs text-red-500 font-mono" role="alert">{suspectFormError}</p>
              )}
            </div>

            {/* Pinned Card Footer - Always visible and within allotted card bounds */}
            <div className="flex items-center justify-end gap-2.5 px-5 sm:px-6 py-3.5 border-t border-[var(--theme-border-subtle)] bg-[var(--theme-bg-surface)] shrink-0">
              <button
                type="button"
                disabled={suspectSaving}
                onClick={() => setSuspectDraft(null)}
                className="rounded-xl border border-[var(--theme-border-subtle)] hover:bg-white/5 px-4 py-2 text-xs sm:text-sm font-medium text-[var(--theme-text-muted)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={suspectSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00daf3] hover:bg-[#00c5dc] px-4 py-2 text-xs sm:text-sm font-bold text-[#05282e] transition-colors disabled:opacity-50 cursor-pointer shadow-md"
              >
                <Save className="h-4 w-4" />
                {suspectSaving ? 'Saving…' : 'Save to case'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
