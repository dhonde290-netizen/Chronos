import React, { useState, useMemo } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Scale, 
  Send,
  Gavel,
  ShieldCheck,
  User,
  FileText
} from 'lucide-react';
import type { DebateTurn } from '../../types/forensic';

export const DebateArenaScreen: React.FC = () => {
  const { debateTurns, evidence } = useCase();
  const [userTurns, setUserTurns] = useState<DebateTurn[]>([]);
  const [argumentInput, setArgumentInput] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<'PROSECUTION_AGENT' | 'DEFENSE_AGENT'>('PROSECUTION_AGENT');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>('');

  const allTurns = useMemo(() => [...debateTurns, ...userTurns], [debateTurns, userTurns]);

  const handlePostArgument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!argumentInput.trim()) return;

    const citedEvidence = evidence.find(ev => ev.id === selectedEvidenceId);

    const newTurn: DebateTurn = {
      id: `TURN-${Date.now()}`,
      speaker: selectedRole,
      speakerTitle: selectedRole === 'PROSECUTION_AGENT' ? 'Prosecution AI Advocate' : 'Defense Counter-Agent',
      argument: argumentInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      citationHash: citedEvidence ? citedEvidence.hash : '',
      confidenceScore: citedEvidence?.confidenceScore ? citedEvidence.confidenceScore : 0,
      statusBadge: citedEvidence ? 'EVIDENCE_CITED' : 'ACTIVE_ARGUMENT'
    };

    setUserTurns(prev => [...prev, newTurn]);
    setArgumentInput('');
    setSelectedEvidenceId('');
  };

  const relevantTurns = allTurns.filter(t => t.speaker === 'PROSECUTION_AGENT' || t.speaker === 'JUDGE_SYNTHESIZER');
  const avgBurden = relevantTurns.length > 0
    ? relevantTurns.reduce((acc, t) => {
        const val = t.confidenceScore <= 1 && t.confidenceScore > 0 ? t.confidenceScore * 100 : t.confidenceScore;
        return acc + val;
      }, 0) / relevantTurns.length
    : (allTurns.length > 0
        ? allTurns.reduce((acc, t) => {
            const val = t.confidenceScore <= 1 && t.confidenceScore > 0 ? t.confidenceScore * 100 : t.confidenceScore;
            return acc + val;
          }, 0) / allTurns.length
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
          card: 'bg-[#14171f]/80 border-[#00daf3]/30 hover:border-[#00daf3]/60 shadow-[0_0_15px_rgba(0,218,243,0.05)]',
          badge: 'bg-[#00daf3]/10 text-[#00daf3] border-[#00daf3]/30',
          icon: <User className="w-3.5 h-3.5" />
        };
      case 'DEFENSE_AGENT':
        return {
          card: 'bg-[#181b22]/80 border-[#f59e0b]/30 hover:border-[#f59e0b]/60 shadow-[0_0_15px_rgba(245,158,11,0.05)]',
          badge: 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30',
          icon: <User className="w-3.5 h-3.5" />
        };
      case 'CONSTITUTIONAL_AUDITOR':
        return {
          card: 'bg-[#161522]/80 border-[#8b5cf6]/30 hover:border-[#8b5cf6]/60 shadow-[0_0_15px_rgba(139,92,246,0.05)]',
          badge: 'bg-[#8b5cf6]/10 text-[#8b5cf6] border-[#8b5cf6]/30',
          icon: <ShieldCheck className="w-3.5 h-3.5" />
        };
      case 'JUDGE_SYNTHESIZER':
        return {
          card: 'bg-[#111915]/80 border-[#10b981]/40 hover:border-[#10b981]/70 shadow-[0_0_15px_rgba(16,185,129,0.08)]',
          badge: 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30',
          icon: <Gavel className="w-3.5 h-3.5" />
        };
      default:
        return {
          card: 'bg-[#121418]/80 border-white/10 hover:border-white/20',
          badge: 'bg-white/10 text-[#949ca8] border-white/20',
          icon: <User className="w-3.5 h-3.5" />
        };
    }
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-5xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Multi-Agent Adversarial Reasoning</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Debate Arena
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Prosecution vs. Defense vs. Constitutional Auditor stress-testing
          </p>
        </div>

        <div className={`flex items-center space-x-2 text-xs font-mono border px-3 py-1.5 rounded-lg ${burdenColor}`}>
          <Scale className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{burdenLabel} ({burdenScore}%)</span>
        </div>
      </div>

      {/* Debate Stream */}
      <div className="space-y-4">
        {allTurns.map((turn) => {
          const roleCfg = getRoleConfig(turn.speaker);
          const formattedConfidence = turn.confidenceScore > 0 
            ? (turn.confidenceScore <= 1 ? (turn.confidenceScore * 100).toFixed(1) : turn.confidenceScore.toFixed(1))
            : null;

          return (
            <div
              key={turn.id}
              className={`p-5 rounded-2xl border backdrop-blur-md transition-all space-y-3 ${roleCfg.card}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded border flex items-center space-x-1.5 ${roleCfg.badge}`}>
                    {roleCfg.icon}
                    <span>{turn.speakerTitle}</span>
                  </span>
                  <span className="text-[11px] font-mono text-[#626a78]">{turn.timestamp}</span>
                </div>

                <div className="flex items-center space-x-2">
                  {turn.statusBadge && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#181b22] text-[#949ca8] border border-white/10 uppercase tracking-wider">
                      {turn.statusBadge.replace(/_/g, ' ')}
                    </span>
                  )}
                  {formattedConfidence && (
                    <span className="text-xs font-mono text-[#949ca8] bg-[#0a0b0d] px-2 py-0.5 rounded border border-white/5">
                      Weight: {formattedConfidence}%
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs text-[#e2e4e9] leading-relaxed">
                {turn.argument}
              </p>

              {turn.citationHash && turn.citationHash.trim() !== '' && (
                <div className="pt-2 border-t border-white/5 flex items-center space-x-2 text-[10px] font-mono text-[#949ca8]">
                  <span className="shrink-0 text-[#626a78]">CITATION BITSTREAM:</span>
                  <span className="text-[#00daf3] bg-[#0a0b0d]/80 px-2 py-0.5 rounded border border-white/10 truncate" title={turn.citationHash}>
                    {turn.citationHash}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Input Box */}
      <form onSubmit={handlePostArgument} className="bg-[#121418]/80 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-[#949ca8]">Submit argument as:</span>
            <div className="flex rounded bg-[#0b0c0e] p-0.5 border border-[#232732]">
              <button
                type="button"
                onClick={() => setSelectedRole('PROSECUTION_AGENT')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  selectedRole === 'PROSECUTION_AGENT' ? 'bg-[#00daf3] text-[#05282e] font-semibold' : 'text-[#949ca8] hover:text-[#f0f2f5]'
                }`}
              >
                Prosecution
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('DEFENSE_AGENT')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  selectedRole === 'DEFENSE_AGENT' ? 'bg-[#f59e0b] text-[#291800] font-semibold' : 'text-[#949ca8] hover:text-[#f0f2f5]'
                }`}
              >
                Defense
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <FileText className="w-3.5 h-3.5 text-[#626a78]" />
            <select
              value={selectedEvidenceId}
              onChange={(e) => setSelectedEvidenceId(e.target.value)}
              className="bg-[#0b0c0e] border border-[#232732] text-[#949ca8] text-xs rounded px-2 py-1 outline-none focus:border-[#00daf3]"
            >
              <option value="">No Evidence Citation (General)</option>
              {evidence.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  Cite: {ev.tagNumber} ({ev.title})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={argumentInput}
            onChange={(e) => setArgumentInput(e.target.value)}
            placeholder="Draft a counter-argument with citation reference..."
            className="flex-1 bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] placeholder-[#626a78] outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs rounded-lg flex items-center space-x-1.5 transition-all shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </div>
      </form>

    </div>
  );
};

