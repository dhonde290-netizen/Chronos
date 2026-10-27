import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Swords, 
  Send, 
  Lock, 
  Bot, 
  User, 
  Scale, 
  Gavel, 
  ShieldCheck, 
  FileText 
} from 'lucide-react';
import type { DebateTurn } from '../../types/forensic';

export const DebateArenaScreen: React.FC = () => {
  const { debateTurns, evidence, addDebateTurn, userRole = 'lead_detective' } = useCase();

  const isAuthorized = ['lead_detective', 'prosecutor', 'lab_examiner'].includes(userRole.toLowerCase());

  const [statement, setStatement] = useState('');
  const [stance, setStance] = useState<'prosecution' | 'defense'>('prosecution');
  const [admissibility, setAdmissibility] = useState('Highly Admissible');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim()) return;

    const citedEvidence = evidence.find(ev => ev.id === selectedEvidenceId);
    const speaker: DebateTurn['speaker'] = stance === 'prosecution' ? 'PROSECUTION_AGENT' : 'DEFENSE_AGENT';

    const newTurn: DebateTurn = {
      id: `turn-${Date.now()}`,
      speaker,
      speakerTitle: `${userRole.replace('_', ' ').toUpperCase()} (${stance === 'prosecution' ? 'Prosecution' : 'Defense Counter'})`,
      argument: statement.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      citationHash: citedEvidence ? citedEvidence.hash : '',
      confidenceScore: citedEvidence?.confidenceScore ? citedEvidence.confidenceScore : (admissibility === 'Highly Admissible' ? 90 : admissibility === 'Challenged' ? 60 : 30),
      statusBadge: citedEvidence ? 'EVIDENCE_CITED' : admissibility.toUpperCase().replace(/\s+/g, '_')
    };

    addDebateTurn(newTurn);
    setStatement('');
    setSelectedEvidenceId('');
  };

  const relevantTurns = debateTurns.filter(t => t.speaker === 'PROSECUTION_AGENT' || t.speaker === 'JUDGE_SYNTHESIZER');
  const avgBurden = relevantTurns.length > 0
    ? relevantTurns.reduce((acc, t) => {
        const val = t.confidenceScore <= 1 && t.confidenceScore > 0 ? t.confidenceScore * 100 : t.confidenceScore;
        return acc + val;
      }, 0) / relevantTurns.length
    : (debateTurns.length > 0
        ? debateTurns.reduce((acc, t) => {
            const val = t.confidenceScore <= 1 && t.confidenceScore > 0 ? t.confidenceScore * 100 : t.confidenceScore;
            return acc + val;
          }, 0) / debateTurns.length
        : 0);

  const burdenScore = Math.round(avgBurden);
  const burdenLabel = burdenScore >= 85 ? 'PROSECUTION BURDEN MET' : burdenScore >= 60 ? 'BURDEN CONTESTED' : 'BURDEN DEFICIENT';
  const burdenColor = burdenScore >= 85 
    ? 'text-[#10b981] border-[#10b981]/30 bg-[#10b981]/10' 
    : burdenScore >= 60 
    ? 'text-[#f59e0b] border-[#f59e0b]/30 bg-[#f59e0b]/10' 
    : 'text-[#ef4444] border-[#ef4444]/30 bg-[#ef4444]/10';

  const getRoleConfig = (speaker: DebateTurn['speaker']) => {
    switch (speaker) {
      case 'PROSECUTION_AGENT':
        return {
          card: 'bg-white border-[#00daf3]/50 hover:border-[#00daf3] shadow-[0_2px_12px_rgba(0,218,243,0.08)]',
          badge: 'bg-[#00daf3]/10 text-[#008ba3] border-[#00daf3]/30',
          icon: <User className="w-3.5 h-3.5" />
        };
      case 'DEFENSE_AGENT':
        return {
          card: 'bg-white border-[#f59e0b]/50 hover:border-[#f59e0b] shadow-[0_2px_12px_rgba(245,158,11,0.08)]',
          badge: 'bg-[#f59e0b]/10 text-[#b45309] border-[#f59e0b]/30',
          icon: <User className="w-3.5 h-3.5" />
        };
      case 'CONSTITUTIONAL_AUDITOR':
        return {
          card: 'bg-white border-[#8b5cf6]/50 hover:border-[#8b5cf6] shadow-[0_2px_12px_rgba(139,92,246,0.08)]',
          badge: 'bg-[#8b5cf6]/10 text-[#6d28d9] border-[#8b5cf6]/30',
          icon: <ShieldCheck className="w-3.5 h-3.5" />
        };
      case 'JUDGE_SYNTHESIZER':
        return {
          card: 'bg-white border-[#10b981]/50 hover:border-[#10b981] shadow-[0_2px_12px_rgba(16,185,129,0.08)]',
          badge: 'bg-[#10b981]/10 text-[#047857] border-[#10b981]/30',
          icon: <Gavel className="w-3.5 h-3.5" />
        };
      default:
        return {
          card: 'bg-white border-[#cbd5e1] hover:border-slate-400',
          badge: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <Bot className="w-3.5 h-3.5" />
        };
    }
  };

  return (
    <div className="flex-1 bg-transparent p-3 sm:p-5 md:p-6 lg:p-8 space-y-5 sm:space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Adversarial Debate Arena</span>
            <span className="opacity-40">///</span>
            <span>Multimodal RAG & Agentic Forensic Argumentation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight flex items-center gap-2.5">
            <Swords className="w-6 h-6 text-[#00daf3]" />
            <span>Debate Arena</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Prosecution vs. Defense vs. Constitutional Auditor stress-testing evidentiary hypotheses in real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Burden score pill */}
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold ${burdenColor}`}>
            <Scale className="w-4 h-4" />
            <span>{burdenLabel} ({burdenScore}%)</span>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#cbd5e1] px-3 py-1.5 rounded-lg text-xs font-mono shadow-xs">
            <span className="text-slate-500">ACTIVE ROLE:</span>
            <span className="text-[#052659] font-bold uppercase">{String(userRole).replace(/_/g, ' ')}</span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Discussion Stream & Transcript (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-[#cbd5e1] rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_-2px_rgba(2,16,36,0.06)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-sm font-bold text-[#021024] flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#00daf3]" />
                Adversarial Reasoning Transcript
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00daf3]/10 text-[#008ba3] border border-[#00daf3]/30 font-bold">
                {debateTurns.length} ROUNDS ACTIVE
              </span>
            </div>

            {/* Dynamic Debate Transcript */}
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {debateTurns.map((turn) => {
                const roleCfg = getRoleConfig(turn.speaker);
                const formattedConfidence = turn.confidenceScore > 0 
                  ? (turn.confidenceScore <= 1 ? (turn.confidenceScore * 100).toFixed(1) : turn.confidenceScore.toFixed(1))
                  : null;

                return (
                  <div
                    key={turn.id}
                    className={`p-4 rounded-xl border transition-all duration-300 ${roleCfg.card}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${roleCfg.badge}`}>
                          {roleCfg.icon}
                          <span>{turn.speakerTitle || turn.speaker.replace(/_/g, ' ')}</span>
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {turn.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-[#021024] leading-relaxed mb-3">
                      {turn.argument}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[10px] font-mono">
                      {turn.citationHash && (
                        <div className="flex items-center space-x-1 text-slate-600">
                          <FileText className="w-3 h-3 text-[#052659]" />
                          <span className="text-slate-500">CITED:</span>
                          <span className="text-[#052659] font-semibold">{turn.citationHash.slice(0, 16)}…</span>
                        </div>
                      )}

                      {formattedConfidence && (
                        <div className="flex items-center space-x-1 ml-auto">
                          <span className="text-slate-500">CONFIDENCE:</span>
                          <span className="text-[#057a55] font-bold">{formattedConfidence}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Input / Role Notice (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {isAuthorized ? (
            <form onSubmit={handleSubmit} className="bg-white border border-[#cbd5e1] rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(2,16,36,0.06)] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <h2 className="text-sm font-bold text-[#021024] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#00daf3]" />
                  Inject Forensic Hypothesis
                </h2>
                <span className="text-[10px] font-mono font-bold text-[#057a55] px-2 py-0.5 rounded bg-[#10b981]/10 border border-[#10b981]/30">
                  INGESTION UNLOCKED
                </span>
              </div>

              {/* Stance Toggle */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Argument Stance</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStance('prosecution')}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      stance === 'prosecution'
                        ? 'bg-[#00daf3]/15 border-[#00daf3] text-[#008ba3] shadow-[0_0_10px_rgba(0,218,243,0.15)]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-[#021024] hover:bg-slate-100'
                    }`}
                  >
                    Prosecution
                  </button>
                  <button
                    type="button"
                    onClick={() => setStance('defense')}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      stance === 'defense'
                        ? 'bg-[#f59e0b]/15 border-[#f59e0b] text-[#b45309] shadow-[0_0_10px_rgba(245,158,11,0.15)]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-[#021024] hover:bg-slate-100'
                    }`}
                  >
                    Defense Counter
                  </button>
                </div>
              </div>

              {/* Cited Evidence (Optional) */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Cite Evidence Artifact</label>
                <select
                  value={selectedEvidenceId}
                  onChange={(e) => setSelectedEvidenceId(e.target.value)}
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-xl p-2.5 text-xs text-[#021024] focus:outline-none focus:border-[#052659] transition-colors"
                >
                  <option value="">No Evidence Cited (General Argument)</option>
                  {evidence.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      [{ev.type}] {ev.title} ({ev.tagNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Hypothesis Statement */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Hypothesis Statement</label>
                <textarea
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  placeholder="Enter detailed forensic claim, SMT contradiction theory, or legal counter argument..."
                  rows={4}
                  required
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-xl p-3 text-xs text-[#021024] placeholder-slate-400 focus:outline-none focus:border-[#052659] transition-colors resize-none"
                />
              </div>

              {/* Admissibility Rating */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Evidentiary Admissibility</label>
                <select
                  value={admissibility}
                  onChange={(e) => setAdmissibility(e.target.value)}
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-xl p-2.5 text-xs text-[#021024] focus:outline-none focus:border-[#052659] transition-colors"
                >
                  <option value="Highly Admissible">Highly Admissible</option>
                  <option value="Challenged">Challenged / Contested</option>
                  <option value="Inadmissible">Inadmissible</option>
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end pt-2 border-t border-slate-200">
                <button
                  type="submit"
                  disabled={!statement.trim()}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-[#00daf3]/15 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Inject Argument</span>
                </button>
              </div>
            </form>
          ) : (
            /* Role-Gated Notice for Unauthorized Roles */
            <div className="bg-white border border-[#cbd5e1] rounded-2xl p-6 shadow-[0_4px_20px_-2px_rgba(2,16,36,0.06)] space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#f59e0b]/10 border border-[#f59e0b]/30 flex items-center justify-center text-[#b45309]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#021024]">Argument Injector Restricted</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Current active role <span className="font-mono text-[#052659] font-bold">{userRole ? String(userRole).replace(/_/g, ' ') : 'Unauthorized'}</span> does not have argument injection privileges.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-[#cbd5e1] text-[11px] font-mono text-slate-600">
                Adversarial transcript stream on the left remains accessible in read-only forensic mode. Required role: Lead Detective, Prosecutor, or Lab Examiner.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DebateArenaScreen;