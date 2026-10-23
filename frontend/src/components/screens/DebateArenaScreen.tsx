import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Swords, 
  Send, 
  Lock, 
  Scale, 
  Bot, 
  User
} from 'lucide-react';

export const DebateArenaScreen: React.FC = () => {
  const caseCtx = useCase() as any;
  const userRole = caseCtx?.activeRole || caseCtx?.currentCase?.userRole || 'lead_detective';

  const isAuthorized = ['lead_detective', 'prosecutor', 'lab_examiner'].includes(userRole);

  const [statement, setStatement] = useState('');
  const [stance, setStance] = useState<'prosecution' | 'defense'>('prosecution');
  const [admissibility, setAdmissibility] = useState('Highly Admissible');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim()) return;
    alert(`Argument injected successfully for role: ${userRole}`);
    setStatement('');
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-6 lg:p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/20">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#f0f2f5] tracking-wide">ADVERSARIAL DEBATE ARENA</h1>
              <p className="text-xs text-[#949ca8]">Multimodal RAG & Agentic Forensic Argumentation System</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-[#121418] border border-white/10 px-3 py-1.5 rounded-lg text-xs font-mono">
          <span className="text-[#949ca8]">ACTIVE ROLE:</span>
          <span className="text-[#00daf3] font-bold uppercase">{String(userRole).replace('_', ' ')}</span>
        </div>
      </div>

      {/* Side-by-Side Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Discussion Stream & Transcript (65% width) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#121418]/80 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h2 className="text-sm font-bold text-[#f0f2f5] flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#00daf3]" />
                Adversarial Reasoning Transcript
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/20">
                LIVE AGENTIC STREAM
              </span>
            </div>

            {/* Mock Debate Messages */}
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2">
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#00daf3] font-bold flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" /> PROSE_AGENT_01
                  </span>
                  <span className="text-[#626a78]">14:22:10 UTC</span>
                </div>
                <p className="text-xs text-[#d1d5db] leading-relaxed">
                  CCTV telemetry at Frame 1042 places Subject A at the perimeter boundary within a 3-minute window of breach.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-red-400 font-bold flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5" /> DEFENSE_COUNTER_BOT
                  </span>
                  <span className="text-[#626a78]">14:23:45 UTC</span>
                </div>
                <p className="text-xs text-[#d1d5db] leading-relaxed">
                  Optical reflection metrics indicate timestamp desynchronization of +180s. Perimeter entry remains uncorroborated by biometric gait analysis.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Input / Role Notice (35% width) */}
        <div className="lg:col-span-5 space-y-4">
          {isAuthorized ? (
            <form onSubmit={handleSubmit} className="bg-[#121418]/80 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <h2 className="text-sm font-bold text-[#f0f2f5] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#00daf3]" />
                  Inject Forensic Hypothesis
                </h2>
                <span className="text-[10px] font-mono text-[#10b981]">UNLOCKED</span>
              </div>

              {/* Stance Toggle */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-[#949ca8]">ARGUMENT STANCE</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStance('prosecution')}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      stance === 'prosecution'
                        ? 'bg-[#00daf3]/20 border-[#00daf3] text-[#00daf3]'
                        : 'bg-white/5 border-white/10 text-[#949ca8]'
                    }`}
                  >
                    Prosecution
                  </button>
                  <button
                    type="button"
                    onClick={() => setStance('defense')}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      stance === 'defense'
                        ? 'bg-red-500/20 border-red-500 text-red-400'
                        : 'bg-white/5 border-white/10 text-[#949ca8]'
                    }`}
                  >
                    Defense Counter
                  </button>
                </div>
              </div>

              {/* Hypothesis Statement */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-[#949ca8]">HYPOTHESIS STATEMENT</label>
                <textarea
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  placeholder="Enter detailed forensic claim or legal counter argument..."
                  rows={4}
                  className="w-full bg-[#0b0c0e] border border-white/10 rounded-xl p-3 text-xs text-[#f0f2f5] placeholder-[#626a78] focus:outline-none focus:border-[#00daf3] transition-colors resize-none"
                />
              </div>

              {/* Admissibility Rating */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-[#949ca8]">EVIDENTIARY ADMISSIBILITY</label>
                <select
                  value={admissibility}
                  onChange={(e) => setAdmissibility(e.target.value)}
                  className="w-full bg-[#0b0c0e] border border-white/10 rounded-xl p-2.5 text-xs text-[#f0f2f5] focus:outline-none focus:border-[#00daf3]"
                >
                  <option value="Highly Admissible">Highly Admissible</option>
                  <option value="Challenged">Challenged / Contested</option>
                  <option value="Inadmissible">Inadmissible</option>
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end pt-2 border-t border-white/5">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#00daf3]/10"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Inject Argument</span>
                </button>
              </div>
            </form>
          ) : (
            /* Role-Gated Notice for Unauthorized Roles */
            <div className="bg-[#121418]/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#f59e0b]/10 border border-[#f59e0b]/30 flex items-center justify-center text-[#f59e0b]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#f0f2f5]">Argument Injector Restricted</h3>
                <p className="text-xs text-[#949ca8] mt-1 leading-relaxed">
                  Current active role <span className="font-mono text-[#00daf3]">{userRole ? String(userRole).replace('_', ' ') : 'Unauthorized'}</span> does not have argument injection privileges.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#0b0c0e] border border-white/5 text-[11px] font-mono text-[#626a78]">
                Adversarial transcript stream on the left remains accessible in read-only forensic mode.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DebateArenaScreen;