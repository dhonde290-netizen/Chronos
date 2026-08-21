import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  AlertTriangle, 
  Sliders, 
  MapPin, 
  Hash, 
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TimelineScreen: React.FC = () => {
  const { timeline, setCopilotOpen, sendCopilotQuery } = useCase();
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [selectedEventId, setSelectedEventId] = useState<string>('TL-002');
  const [driftAdjustment, setDriftAdjustment] = useState<number>(0);
  const navigate = useNavigate();

  const filteredTimeline = activeFilter === 'ALL'
    ? timeline
    : timeline.filter(e => e.type === activeFilter);

  const selectedEvent = timeline.find(e => e.id === selectedEventId) || timeline[1];

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">CHRONOLOGICAL SYNTHESIS</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Case Timeline
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            Synthesized event stream across CCTV, Cell Towers, and System Logs
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-1 bg-[#121418] p-1 rounded-lg border border-[#1e222b] text-xs">
          {['ALL', 'DIGITAL', 'BIOMETRIC', 'TESTIMONIAL'].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1 rounded-md transition-all ${
                activeFilter === f
                  ? 'bg-[#00daf3] text-[#05282e] font-semibold'
                  : 'text-[#949ca8] hover:text-[#f0f2f5]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Event Stream (Left) + SMT Alibi Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Events (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative border-l border-[#232732] ml-3 pl-6 space-y-6">
            {filteredTimeline.map((event) => {
              const isSelected = selectedEvent.id === event.id;
              const isViolation = !!event.alibiViolation;

              return (
                <div
                  key={event.id}
                  onClick={() => setSelectedEventId(event.id)}
                  className={`relative p-4 rounded-xl border transition-all cursor-pointer bg-[#121418]/60 backdrop-blur-md shadow-lg ${
                    isViolation
                      ? 'border-[#ef4444]/60 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                      : isSelected
                      ? 'border-[#00daf3] ring-1 ring-[#00daf3]'
                      : 'border-white/10 hover:border-[#00daf3]/40'
                  }`}
                >
                  {/* Timeline Dot */}
                  <div className={`absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    isViolation
                      ? 'bg-[#ef4444] border-white ring-2 ring-[#ef4444]/30'
                      : isSelected
                      ? 'bg-[#00daf3] border-white ring-2 ring-[#00daf3]/30'
                      : 'bg-[#1e222b] border-[#626a78]'
                  }`} />

                  {/* Header */}
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-semibold text-[#00daf3]">
                        {event.timestamp}
                      </span>
                      <span className="text-[10px] font-mono text-[#949ca8] bg-[#181b22] px-2 py-0.5 rounded">
                        {event.source}
                      </span>
                    </div>

                    {isViolation && (
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#ef4444]/10 border border-[#ef4444]/30 text-[#ef4444]">
                        ALIBI CONFLICT
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-sm text-[#f0f2f5] mb-1">
                    {event.title}
                  </h3>

                  <p className="text-xs text-[#949ca8] leading-relaxed mb-3">
                    {event.description}
                  </p>

                  {/* Media Snapshot Preview */}
                  {event.mediaUrl && (
                    <div className="mb-3 h-32 rounded-lg overflow-hidden border border-[#232732] bg-[#0a0b0d]">
                      <img src={event.mediaUrl} alt={event.title} className="w-full h-full object-cover grayscale opacity-80" />
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="pt-2 border-t border-[#1e222b] flex items-center justify-between text-[11px] text-[#626a78]">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-[#949ca8]" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center space-x-1 font-mono">
                      <Hash className="w-3 h-3 text-[#00daf3]" />
                      <span className="truncate max-w-[120px] text-[#00daf3]">{event.hash}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Alibi Buster Card */}
          <div className="rounded-xl bg-[#121418]/60 backdrop-blur-md border border-[#ef4444]/50 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center space-x-2 text-[#ef4444]">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-semibold text-sm">Alibi Contradiction</span>
              </div>
              <span className="text-[10px] font-mono bg-[#ef4444]/10 text-[#ef4444] px-2 py-0.5 rounded font-semibold">
                SMT Z3 SOLVER
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-[#181b22]/70 p-3 rounded-lg space-y-2 border border-white/5">
                <div className="text-[11px] text-[#949ca8]">Queens Diner Check-in ➔ Wall St Vault</div>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="bg-[#121418]/80 p-2 rounded">
                    <span className="text-[10px] text-[#626a78] block">DISTANCE</span>
                    <span className="text-xs font-bold text-[#f59e0b]">14.8 mi</span>
                  </div>
                  <div className="bg-[#121418]/80 p-2 rounded">
                    <span className="text-[10px] text-[#626a78] block">TIME DELTA</span>
                    <span className="text-xs font-bold text-[#00daf3]">12.8 min</span>
                  </div>
                  <div className="bg-[#121418]/80 p-2 rounded">
                    <span className="text-[10px] text-[#626a78] block">REQ. SPEED</span>
                    <span className="text-xs font-bold text-[#ef4444]">69.4 mph</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#949ca8] leading-relaxed">
                Traversing 14.8 miles through Manhattan grid in 12.8 minutes requires 69.4 mph average speed (Grid Limit: 25 mph). <strong>Suspect alibi mathematically impossible.</strong>
              </p>

              <div className="pt-2 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setCopilotOpen(true);
                    sendCopilotQuery("Explain Marcus Vance Z3 SMT impossible alibi proof.");
                  }}
                  className="px-3.5 py-1.5 bg-[#ef4444] hover:bg-[#ef4444]/90 text-white rounded-lg text-xs font-medium transition-all shadow-md"
                >
                  Inspect Proof
                </button>

                <button
                  onClick={() => navigate('/gait-analysis')}
                  className="px-3.5 py-1.5 bg-[#181b22]/80 hover:bg-[#20242e] text-[#00daf3] rounded-lg text-xs font-medium flex items-center space-x-1 transition-all border border-white/5"
                >
                  <span>Gait Match</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Clock Drift Slider */}
          <div className="rounded-xl bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#f0f2f5] flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#00daf3]" />
                <span>Clock Drift Calibration</span>
              </span>
              <span className="text-[10px] font-mono text-[#949ca8]">{driftAdjustment} ms</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              value={driftAdjustment}
              onChange={(e) => setDriftAdjustment(parseInt(e.target.value))}
              className="w-full accent-[#00daf3]"
            />
          </div>

        </div>
      </div>
    </div>
  );
};
