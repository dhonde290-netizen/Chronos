import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Scale, 
  Send 
} from 'lucide-react';
import type { DebateTurn } from '../../types/forensic';

export const DebateArenaScreen: React.FC = () => {
  const { debateTurns } = useCase();
  const [localTurns, setLocalTurns] = useState<DebateTurn[]>(debateTurns);
  const [argumentInput, setArgumentInput] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<'PROSECUTION_AGENT' | 'DEFENSE_AGENT'>('PROSECUTION_AGENT');

  const handlePostArgument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!argumentInput.trim()) return;

    const newTurn: DebateTurn = {
      id: `TURN-${Date.now()}`,
      speaker: selectedRole,
      speakerTitle: selectedRole === 'PROSECUTION_AGENT' ? 'Prosecution AI Advocate' : 'Defense Counter-Agent',
      argument: argumentInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      citationHash: '0x3b927e1f48',
      confidenceScore: 0.94,
      statusBadge: 'ACTIVE_ARGUMENT'
    };

    setLocalTurns(prev => [...prev, newTurn]);
    setArgumentInput('');
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-5xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">MULTI-AGENT ADVERSARIAL REASONING</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Debate Arena
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            Prosecution vs. Defense vs. Constitutional Auditor stress-testing
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono bg-[#121418] border border-[#1e222b] px-3 py-1.5 rounded-lg text-[#10b981]">
          <Scale className="w-4 h-4 text-[#10b981]" />
          <span>PROSECUTION BURDEN MET (94%)</span>
        </div>
      </div>

      {/* Debate Stream */}
      <div className="space-y-4">
        {localTurns.map((turn) => {
          const isPros = turn.speaker === 'PROSECUTION_AGENT';
          const isDef = turn.speaker === 'DEFENSE_AGENT';

          return (
            <div
              key={turn.id}
              className={`p-5 rounded-2xl border backdrop-blur-md shadow-lg transition-all ${
                isPros
                  ? 'bg-[#14171f]/70 border-[#00daf3]/30'
                  : isDef
                  ? 'bg-[#181b22]/70 border-[#f59e0b]/30'
                  : 'bg-[#121418]/70 border-[#10b981]/30'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    isPros ? 'bg-[#00daf3]/10 text-[#00daf3]' : isDef ? 'bg-[#f59e0b]/10 text-[#f59e0b]' : 'bg-[#10b981]/10 text-[#10b981]'
                  }`}>
                    {turn.speakerTitle}
                  </span>
                  <span className="text-[11px] text-[#626a78]">{turn.timestamp}</span>
                </div>

                {turn.confidenceScore && (
                  <span className="text-xs font-mono text-[#949ca8]">
                    Weight: {(turn.confidenceScore * 100).toFixed(0)}%
                  </span>
                )}
              </div>

              <p className="text-xs text-[#e2e4e9] leading-relaxed mb-3">
                {turn.argument}
              </p>

              {turn.citationHash && (
                <div className="pt-2 border-t border-white/5 flex items-center space-x-2 text-[10px] font-mono text-[#949ca8]">
                  <span>CITATION BITSTREAM:</span>
                  <span className="text-[#00daf3] bg-[#0b0c0e]/80 px-1.5 py-0.5 rounded border border-white/10">
                    {turn.citationHash}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Input Box */}
      <form onSubmit={handlePostArgument} className="bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-[#949ca8]">Submit argument as:</span>
            <div className="flex rounded bg-[#0b0c0e] p-0.5 border border-[#232732]">
              <button
                type="button"
                onClick={() => setSelectedRole('PROSECUTION_AGENT')}
                className={`px-2.5 py-1 rounded text-xs transition-all ${
                  selectedRole === 'PROSECUTION_AGENT' ? 'bg-[#00daf3] text-[#05282e] font-semibold' : 'text-[#949ca8]'
                }`}
              >
                Prosecution
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('DEFENSE_AGENT')}
                className={`px-2.5 py-1 rounded text-xs transition-all ${
                  selectedRole === 'DEFENSE_AGENT' ? 'bg-[#f59e0b] text-[#291800] font-semibold' : 'text-[#949ca8]'
                }`}
              >
                Defense
              </button>
            </div>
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
            className="px-4 py-2 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs rounded-lg flex items-center space-x-1.5 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </div>
      </form>

    </div>
  );
};
