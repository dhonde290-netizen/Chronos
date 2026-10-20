import React, { useState, useMemo } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  AlertTriangle, 
  MapPin, 
  ArrowRight, 
  Activity,
  CheckCircle,
  ShieldAlert,
  Database
} from 'lucide-react';
import type { EvidenceType } from '../../types/forensic';

// Define our type configuration to match Evidence Vault
const getTypeConfig = (type: EvidenceType | string) => {
  switch (type) {
    case 'BALLISTICS': return { dot: 'bg-[#f59e0b]', ring: 'ring-[#f59e0b]/30', text: 'text-[#f59e0b]' };
    case 'DIGITAL': return { dot: 'bg-[#00daf3]', ring: 'ring-[#00daf3]/30', text: 'text-[#00daf3]' };
    case 'BIOMETRIC': return { dot: 'bg-[#10b981]', ring: 'ring-[#10b981]/30', text: 'text-[#10b981]' };
    case 'TESTIMONIAL': return { dot: 'bg-[#8b5cf6]', ring: 'ring-[#8b5cf6]/30', text: 'text-[#8b5cf6]' };
    case 'PHYSICAL': return { dot: 'bg-[#ec4899]', ring: 'ring-[#ec4899]/30', text: 'text-[#ec4899]' };
    default: return { dot: 'bg-[#949ca8]', ring: 'ring-[#949ca8]/30', text: 'text-[#949ca8]' };
  }
};

export const TimelineScreen: React.FC = () => {
  const { timeline, setCopilotOpen, sendCopilotQuery } = useCase();

  // Dynamically extract available types from the timeline
  const availableTypes = useMemo(() => {
    const types = new Set<string>();
    timeline.forEach(e => types.add(e.type));
    return ['ALL', ...Array.from(types).sort()];
  }, [timeline]);

  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  
  // Default to first event if any
  const [selectedEventId, setSelectedEventId] = useState<string | null>(timeline[0]?.id || null);

  const filteredTimeline = useMemo(() => {
    return activeFilter === 'ALL'
      ? timeline
      : timeline.filter(e => e.type === activeFilter);
  }, [timeline, activeFilter]);

  const selectedEvent = timeline.find(e => e.id === selectedEventId) || timeline[0];

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Chronological Synthesis</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Case Timeline
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Synthesized event stream across CCTV, Cell Towers, and System Logs
          </p>
        </div>

        {/* Dynamic Filters with Counts */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-lg border text-xs evidence-filter-bar">
          {availableTypes.map((f) => {
            const count = f === 'ALL' ? timeline.length : timeline.filter(e => e.type === f).length;
            const isActive = activeFilter === f;
            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#00daf3]/10 border border-[#00daf3]/30 text-[#00daf3] shadow-[0_0_10px_rgba(0,218,243,0.1)]'
                    : 'border border-transparent text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)]'
                }`}
              >
                <span className={isActive ? 'font-semibold' : 'font-medium'}>{f}</span>
                <span className={`px-1.5 py-0.5 rounded font-mono text-[9px] ${
                  isActive ? 'bg-[#00daf3]/20 text-[#00daf3]' : 'bg-[#181b22] text-[#626a78] timeline-filter-badge-inactive'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Events (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative border-l border-[var(--theme-border-grid)] ml-3 pl-6 space-y-6 pb-8 timeline-track-spine">
            {filteredTimeline.map((event) => {
              const isSelected = selectedEvent?.id === event.id;
              const isViolation = !!event.alibiViolation;
              const tConf = getTypeConfig(event.type);
              const isVideoEvent = event.mediaUrl && (event.mediaUrl.startsWith('blob:') || event.mediaUrl.startsWith('data:video') || event.mediaUrl.endsWith('.mp4'));

              return (
                <div
                  key={event.id}
                  onClick={() => setSelectedEventId(event.id)}
                  className={`relative p-4 rounded-xl border transition-all cursor-pointer bg-[#121418]/80 backdrop-blur-md shadow-lg group timeline-event-card ${
                    isViolation
                      ? isSelected 
                        ? 'border-[#ef4444] shadow-[0_0_20px_rgba(239,68,68,0.15)] ring-1 ring-[#ef4444]/50 timeline-event-card-violation-selected'
                        : 'border-[#ef4444]/40 hover:border-[#ef4444]/80 timeline-event-card-violation'
                      : isSelected
                      ? 'border-[#00daf3] shadow-[0_0_20px_rgba(0,218,243,0.15)] ring-1 ring-[#00daf3]/50 timeline-event-card-selected'
                      : 'border-white/10 hover:border-white/20 timeline-event-card-idle'
                  }`}
                >
                  {/* Timeline Dot */}
                  <div className={`absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
                    isViolation
                      ? 'bg-[#ef4444] border-[var(--theme-bg-app)] ring-2 ring-[#ef4444]/40 shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                      : isSelected
                      ? `${tConf.dot} border-[var(--theme-bg-app)] ring-2 ${tConf.ring} shadow-[0_0_8px_currentColor]`
                      : 'bg-[#1e222b] border-[#626a78] group-hover:bg-[#4a5568] timeline-dot-unselected'
                  }`} />

                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-sm font-bold text-[var(--theme-text-primary)]">
                        {event.timestamp}
                      </span>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border border-[var(--theme-border-subtle)] ${tConf.text} bg-[#181b22]`}>
                        {event.type}
                      </span>
                    </div>

                    {isViolation && (
                      <span className="flex items-center space-x-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#ef4444]/10 border border-[#ef4444]/30 text-[#ef4444] tracking-wide uppercase">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Alibi Conflict</span>
                      </span>
                    )}
                  </div>

                  <h3 className={`font-semibold text-sm mb-1.5 transition-colors ${isSelected ? 'text-[#00daf3]' : 'text-[var(--theme-text-primary)] group-hover:text-[var(--theme-text-secondary)]'}`}>
                    {event.title}
                  </h3>

                  <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed mb-4 line-clamp-2">
                    {event.description}
                  </p>

                  {/* Media Snapshot Preview */}
                  {event.mediaUrl && (
                    <div className="mb-4 h-28 rounded-lg overflow-hidden border border-[var(--theme-border-subtle)] bg-[#0a0b0d] relative group/img">
                      {isVideoEvent ? (
                        <video 
                          src={event.mediaUrl} 
                          muted 
                          loop 
                          playsInline 
                          className="w-full h-full object-cover opacity-80 group-hover/img:opacity-100" 
                        />
                      ) : (
                        <img 
                          src={event.mediaUrl} 
                          alt={event.title} 
                          className="w-full h-full object-cover grayscale opacity-60 transition-all duration-500 group-hover/img:grayscale-0 group-hover/img:opacity-100" 
                        />
                      )}
                      {isVideoEvent && (
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-mono text-[#00daf3] border border-[#00daf3]/30 pointer-events-none">
                          CCTV VIDEO
                        </div>
                      )}
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="pt-3 border-t border-[var(--theme-border-subtle)] flex items-center text-[11px] text-[var(--theme-text-dim)]">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-[var(--theme-text-dim)] shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {filteredTimeline.length === 0 && (
              <div className="text-sm text-[var(--theme-text-dim)] p-4 text-center border border-dashed border-[var(--theme-border-grid)] bg-[var(--theme-bg-card)] rounded-lg">
                No events found for this filter.
              </div>
            )}
          </div>
        </div>

        {/* Right Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {selectedEvent ? (
            selectedEvent.alibiViolation ? (
              <div className="rounded-xl bg-[#121418]/80 backdrop-blur-md border border-[#ef4444]/50 p-5 space-y-5 shadow-xl relative overflow-hidden alibi-contradiction-card">
                {/* Alibi Buster Card - Dynamic */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#ef4444] to-[#f59e0b]" />
                
                <div className="flex items-start justify-between pb-4 border-b border-[var(--theme-border-subtle)]">
                  <div>
                    <div className="flex items-center space-x-2 text-[#ef4444] mb-1">
                      <ShieldAlert className="w-4 h-4" />
                      <span className="font-bold text-sm tracking-wide">Alibi Contradiction</span>
                    </div>
                    <div className="text-[10px] text-[var(--theme-text-muted)]">{selectedEvent.title}</div>
                  </div>
                  <span className="text-[10px] font-mono bg-[#ef4444]/10 text-[#ef4444] px-2 py-1 rounded border border-[#ef4444]/20 font-bold uppercase tracking-wider">
                    SMT Solver Proof
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="bg-[#181b22]/70 p-4 rounded-lg border border-[var(--theme-border-subtle)] shadow-inner alibi-metrics-container">
                    <div className="flex items-center justify-between text-xs text-[var(--theme-text-muted)] mb-3">
                      <span className="truncate max-w-[140px]" title={selectedEvent.alibiViolation.contradictionWith}>
                        {selectedEvent.alibiViolation.contradictionWith.split(' at ')[0] || "Reported Location"}
                      </span>
                      <ArrowRight className="w-3 h-3 text-[var(--theme-text-dim)] shrink-0 mx-2" />
                      <span className="truncate max-w-[140px]" title={selectedEvent.location}>
                        {selectedEvent.location.split('//')[0]}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-[#0a0b0d]/80 p-2.5 rounded border border-[var(--theme-border-subtle)] timeline-metric-tile">
                        <span className="text-[9px] font-mono text-[var(--theme-text-dim)] block mb-1">DISTANCE</span>
                        <span className="text-sm font-bold text-[#f59e0b]">{selectedEvent.alibiViolation.distanceMiles.toFixed(1)} mi</span>
                      </div>
                      <div className="bg-[#0a0b0d]/80 p-2.5 rounded border border-[var(--theme-border-subtle)] timeline-metric-tile">
                        <span className="text-[9px] font-mono text-[var(--theme-text-dim)] block mb-1">TIME DELTA</span>
                        <span className="text-sm font-bold text-[#00daf3]">{selectedEvent.alibiViolation.deltaMinutes.toFixed(1)} min</span>
                      </div>
                      <div className="bg-[#0a0b0d]/80 p-2.5 rounded border border-[var(--theme-border-subtle)] timeline-metric-tile">
                        <span className="text-[9px] font-mono text-[var(--theme-text-dim)] block mb-1">REQ. SPEED</span>
                        <span className="text-sm font-bold text-[#ef4444]">{selectedEvent.alibiViolation.requiredSpeedMph.toFixed(1)} mph</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-[var(--theme-text-primary)] leading-relaxed bg-[#ef4444]/5 p-3 rounded border-l-2 border-[#ef4444]">
                    <span className="font-semibold text-[#ef4444]">SMT Solver Verdict:</span> Speed limit exceeded. Traversing downtown Manhattan at {selectedEvent.alibiViolation.requiredSpeedMph.toFixed(1)} mph is physically impossible.
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setCopilotOpen(true);
                        sendCopilotQuery(`Explain SMT solver proof for event ${selectedEvent.id}: ${selectedEvent.alibiViolation?.physicsSolver}`);
                      }}
                      className="w-full px-4 py-2 bg-[#ef4444]/10 hover:bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/30 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Inspect Proof</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#121418]/80 backdrop-blur-md border border-[var(--theme-border-subtle)] flex flex-col shadow-xl overflow-hidden timeline-inspector-card">
                {/* Standard Event Details Card */}
                <div className="p-4 border-b border-[var(--theme-border-subtle)] bg-[#181b22]/50 flex items-start justify-between timeline-inspector-header">
                  <div>
                    <h2 className="text-sm font-bold text-[var(--theme-text-primary)] mb-1">{selectedEvent.title}</h2>
                    <div className="flex items-center space-x-2 text-[10px] font-mono text-[var(--theme-text-muted)]">
                      <span>{selectedEvent.id}</span>
                      <span>•</span>
                      <span>{selectedEvent.isoTime}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded bg-[#181b22] border border-[var(--theme-border-subtle)] ${getTypeConfig(selectedEvent.type).text}`}>
                    {selectedEvent.type}
                  </span>
                </div>

                {selectedEvent.mediaUrl && (
                  <div className="h-56 w-full bg-[#0a0b0d] relative group overflow-hidden">
                    {(selectedEvent.mediaUrl.startsWith('blob:') || selectedEvent.mediaUrl.startsWith('data:video') || selectedEvent.mediaUrl.endsWith('.mp4')) ? (
                      <video 
                        src={selectedEvent.mediaUrl} 
                        controls 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <img 
                        src={selectedEvent.mediaUrl} 
                        alt="Event Media" 
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                      />
                    )}
                  </div>
                )}

                <div className="p-5 space-y-5 flex-1">
                  <div className="space-y-1.5">
                    <h3 className="text-[10px] font-bold text-[var(--theme-text-dim)] uppercase tracking-wider">Event Description</h3>
                    <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed">
                      {selectedEvent.description}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <h3 className="text-[10px] font-bold text-[var(--theme-text-dim)] uppercase tracking-wider flex items-center gap-1"><MapPin className="w-3 h-3"/> Location</h3>
                      <p className="text-xs text-[var(--theme-text-muted)]">{selectedEvent.location}</p>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-[10px] font-bold text-[var(--theme-text-dim)] uppercase tracking-wider flex items-center gap-1"><Database className="w-3 h-3"/> Source</h3>
                      <p className="text-xs text-[var(--theme-text-muted)]">{selectedEvent.source}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--theme-border-subtle)] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--theme-text-dim)]">Verification Status</span>
                      {selectedEvent.verified ? (
                        <span className="flex items-center text-[#10b981] space-x-1 font-medium bg-[#10b981]/10 px-2 py-0.5 rounded border border-[#10b981]/20">
                          <CheckCircle className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      ) : (
                        <span className="text-[#f59e0b] bg-[#f59e0b]/10 px-2 py-0.5 rounded border border-[#f59e0b]/20 font-medium">
                          Unverified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--theme-text-dim)]">Cryptographic Hash</span>
                      <span className="font-mono text-[10px] text-[var(--theme-text-muted)] truncate max-w-[200px]" title={selectedEvent.hash}>
                        {selectedEvent.hash}...
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          ) : (
            <div className="rounded-xl bg-[#121418]/50 border border-[var(--theme-border-subtle)] p-8 text-center text-xs text-[var(--theme-text-muted)]">
              Select an event to view full forensic telemetry and SMT verification.
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
