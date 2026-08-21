import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { EvidenceCard } from '../shared/EvidenceCard';
import { 
  Users, 
  Cpu, 
  FileText, 
  Layers, 
  CheckCircle2, 
  ArrowUpRight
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
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-[#00daf3] mb-1">
            <span>OPERATION BROKEN LEDGER</span>
            <span>•</span>
            <span className="text-[#949ca8]">CASE #8821</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#f0f2f5] tracking-tight">
            Investigation Cockpit
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            Physical & digital evidentiary synthesis • Manhattan Financial District Sub-Level 3
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setCopilotOpen(true);
              sendCopilotQuery("Run Z3 SMT Alibi Verification on Suspect Marcus Vance");
            }}
            className="px-3.5 py-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs flex items-center space-x-1.5 transition-all shadow-[0_0_15px_rgba(0,218,243,0.25)]"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Verify Alibi (Z3 SMT)</span>
          </button>

          <button
            onClick={() => navigate('/court-dossier')}
            className="px-3.5 py-2 rounded-lg bg-[#14171f] hover:bg-[#1a1e28] text-[#e2e4e9] border border-[#232732] text-xs font-medium flex items-center space-x-1.5 transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-[#949ca8]" />
            <span>Court Dossier</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
          <div className="text-[11px] font-mono text-[#949ca8]">COURT READINESS</div>
          <div className="text-2xl font-bold text-[#00daf3]">{metadata.courtReadinessScore}%</div>
          <div className="text-[10px] text-[#10b981]">Daubert Standard Verified</div>
        </div>

        <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
          <div className="text-[11px] font-mono text-[#949ca8]">EVIDENCE ITEMS</div>
          <div className="text-2xl font-bold text-[#f0f2f5]">{evidence.length}</div>
          <div className="text-[10px] text-[#949ca8]">All Bitstream Hashed</div>
        </div>

        <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
          <div className="text-[11px] font-mono text-[#949ca8]">MERKLE CHAIN</div>
          <div className="text-2xl font-bold text-[#10b981]">4 Blocks</div>
          <div className="text-[10px] text-[#949ca8]">Zero Taint Detected</div>
        </div>

        <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
          <div className="text-[11px] font-mono text-[#949ca8]">SUSPECTS</div>
          <div className="text-2xl font-bold text-[#ef4444]">{suspects.length} Identified</div>
          <div className="text-[10px] text-[#ef4444]">1 Alibi Contradicted</div>
        </div>
      </div>

      {/* Main Content: Suspects (Left) + Evidence Grid (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Suspects (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-sm font-semibold text-[#f0f2f5] flex items-center space-x-2">
              <Users className="w-4 h-4 text-[#00daf3]" />
              <span>Suspect Roster</span>
            </h2>
            <span className="text-xs font-mono text-[#626a78]">{suspects.length} Persons of Interest</span>
          </div>

          <div className="space-y-3">
            {suspects.map((suspect) => {
              const isSelected = selectedSuspect?.id === suspect.id;

              return (
                <div
                  key={suspect.id}
                  onClick={() => setSelectedSuspect(suspect)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-[#121418]/60 backdrop-blur-md shadow-lg ${
                    isSelected 
                      ? 'border-[#00daf3] ring-1 ring-[#00daf3]' 
                      : 'border-white/10 hover:border-[#00daf3]/40'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <img
                      src={suspect.avatarUrl}
                      alt={suspect.name}
                      className="w-14 h-14 rounded-lg object-cover border border-[#232732] grayscale shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-sm text-[#f0f2f5] truncate">
                          {suspect.name}
                        </h3>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ef4444]/10 text-[#ef4444] font-medium">
                          {suspect.threatLevel}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-[#00daf3]">{suspect.alias}</div>
                      <div className="text-[11px] text-[#949ca8] truncate mt-0.5">{suspect.role}</div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-[#181b22]/70 p-2 rounded-lg">
                      <span className="text-[#626a78] block text-[10px]">GAIT MATCH</span>
                      <span className="text-[#00daf3] font-semibold">{suspect.gaitMatchConfidence}%</span>
                    </div>
                    <div className="bg-[#181b22]/70 p-2 rounded-lg">
                      <span className="text-[#626a78] block text-[10px]">ALIBI</span>
                      <span className="text-[#ef4444] font-semibold">{suspect.alibiStatus}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Graph Link */}
          <div className="p-4 rounded-xl border border-white/10 bg-[#121418]/60 backdrop-blur-md shadow-lg space-y-2">
            <h3 className="text-xs font-semibold text-[#f0f2f5]">Crime Scene Graph</h3>
            <p className="text-xs text-[#949ca8] leading-relaxed">
              Multi-hop linkages verified between Marcus Vance, recovered Sig Sauer 9mm, and vault keypad DNA.
            </p>
            <button
              onClick={() => navigate('/knowledge-graph')}
              className="text-xs text-[#00daf3] hover:underline flex items-center space-x-1 font-medium pt-1"
            >
              <span>Explore Graph Network</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Evidence Gallery (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-semibold text-[#f0f2f5] flex items-center space-x-2">
                <Layers className="w-4 h-4 text-[#00daf3]" />
                <span>Evidence Vault</span>
              </h2>
              <span className="text-xs font-mono text-[#626a78]">({filteredEvidence.length} items)</span>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center space-x-1 bg-[#121418]/60 backdrop-blur-md p-1 rounded-lg border border-white/10 text-xs">
              {['ALL', 'BALLISTICS', 'DIGITAL', 'BIOMETRIC'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterType(tab)}
                  className={`px-3 py-1 rounded-md transition-all ${
                    filterType === tab
                      ? 'bg-[#00daf3] text-[#05282e] font-semibold'
                      : 'text-[#949ca8] hover:text-[#f0f2f5]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Evidence Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvidence.map((item) => (
              <EvidenceCard
                key={item.id}
                item={item}
                isSelected={selectedEvidence?.id === item.id}
                onClick={() => setSelectedEvidence(item)}
              />
            ))}
          </div>

          {/* Selected Evidence Details */}
          {selectedEvidence && (
            <div className="p-4 rounded-xl border border-white/10 bg-[#121418]/70 backdrop-blur-md shadow-xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono text-[#00daf3] font-semibold">SELECTED:</span>
                  <span className="text-sm font-semibold text-[#f0f2f5]">{selectedEvidence.title}</span>
                </div>
                <span className="text-[11px] font-mono text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded border border-[#10b981]/20">
                  {selectedEvidence.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#181b22]/70 p-2.5 rounded-lg border border-white/5">
                  <span className="text-[#626a78] block text-[10px]">RECOVERED AT</span>
                  <span className="text-[#e2e4e9] font-medium">{selectedEvidence.location}</span>
                </div>
                <div className="bg-[#181b22]/70 p-2.5 rounded-lg border border-white/5">
                  <span className="text-[#626a78] block text-[10px]">COLLECTED BY</span>
                  <span className="text-[#e2e4e9] font-medium">{selectedEvidence.collector}</span>
                </div>
                <div className="bg-[#181b22]/70 p-2.5 rounded-lg border border-white/5">
                  <span className="text-[#626a78] block text-[10px]">MATCH PROBABILITY</span>
                  <span className="text-[#00daf3] font-semibold">{selectedEvidence.confidenceScore || 99.0}%</span>
                </div>
              </div>

              {selectedEvidence.dualSignatures && (
                <div className="p-2.5 rounded-lg bg-[#181b22]/70 border border-white/5 flex items-center justify-between text-xs text-[#949ca8]">
                  <span className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
                    <span>Dual Custody: {selectedEvidence.dualSignatures.officer} ⇄ {selectedEvidence.dualSignatures.custodian}</span>
                  </span>
                  <span className="text-[10px] font-mono">{selectedEvidence.dualSignatures.timestamp}</span>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
