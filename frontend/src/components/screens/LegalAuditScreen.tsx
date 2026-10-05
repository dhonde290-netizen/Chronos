import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  RefreshCw,
  AlertTriangle,
  AlertOctagon
} from 'lucide-react';
import type { ConstitutionalAuditItem, MerkleDAGBlock } from '../../types/forensic';

export const LegalAuditScreen: React.FC = () => {
  const { constitutionalItems, merkleBlocks, verifyMerkleChain, metadata, isMerkleVerified } = useCase();
  const [activeTab, setActiveTab] = useState<'AUDIT' | 'MERKLE'>('AUDIT');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      verifyMerkleChain();
      setIsVerifying(false);
    }, 500);
  };

  const totalItems = constitutionalItems.length;
  const compliantCount = constitutionalItems.filter(i => i.status === 'COMPLIANT').length;
  const warningCount = constitutionalItems.filter(i => i.status === 'WARNING').length;
  const excludedCount = constitutionalItems.filter(i => i.status === 'EXCLUDED').length;

  const compliancePercent = totalItems > 0 ? Math.round((compliantCount / totalItems) * 100) : 100;
  const suppressionPercent = totalItems > 0 ? ((excludedCount / totalItems) * 100).toFixed(1) : '0.0';

  const getStatusBadge = (status: ConstitutionalAuditItem['status']) => {
    switch (status) {
      case 'COMPLIANT':
        return {
          badge: 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/20',
          admissibility: (
            <div className="flex items-center space-x-1.5 text-xs text-[#10b981] font-medium shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              <span>Valid & Admissible</span>
            </div>
          )
        };
      case 'WARNING':
        return {
          badge: 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/20',
          admissibility: (
            <div className="flex items-center space-x-1.5 text-xs text-[#f59e0b] font-medium shrink-0">
              <AlertTriangle className="w-4 h-4" />
              <span>Admissibility Warning</span>
            </div>
          )
        };
      case 'EXCLUDED':
        return {
          badge: 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20',
          admissibility: (
            <div className="flex items-center space-x-1.5 text-xs text-[#ef4444] font-medium shrink-0">
              <AlertOctagon className="w-4 h-4" />
              <span>Suppression Excluded</span>
            </div>
          )
        };
    }
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">CONSTITUTIONAL ADHERENCE & CRYPTOGRAPHY</div>
          <h1 className="text-2xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Legal & Cryptographic Audit
          </h1>
          <p className="text-xs text-[var(--theme-text-muted)] mt-1">
            4th/5th Amendment suppression risk auditing and zero-knowledge Merkle integrity
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 bg-[var(--theme-bg-surface)] p-1 rounded-lg border border-[var(--theme-border-grid)] text-xs">
          <button
            onClick={() => setActiveTab('AUDIT')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
              activeTab === 'AUDIT' 
                ? 'bg-[#00daf3] text-[#05282e] font-semibold' 
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Constitutional Rules</span>
          </button>
          <button
            onClick={() => setActiveTab('MERKLE')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
              activeTab === 'MERKLE' 
                ? 'bg-[#00daf3] text-[#05282e] font-semibold' 
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Merkle-DAG Chain</span>
          </button>
        </div>
      </div>

      {activeTab === 'AUDIT' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">TOTAL RULES AUDITED</div>
              <div className="text-2xl font-bold text-[var(--theme-text-primary)]">{totalItems} Checks</div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                {compliantCount} pass • {warningCount} warning • {excludedCount} excluded
              </div>
            </div>
            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">COMPLIANCE SCORE</div>
              <div className={`text-2xl font-bold ${
                compliancePercent === 100 ? 'text-[#10b981]' : compliancePercent >= 70 ? 'text-[#f59e0b]' : 'text-[#ef4444]'
              }`}>
                {compliancePercent}% {compliancePercent === 100 ? 'PASS' : compliancePercent >= 70 ? 'CONDITIONAL' : 'FAIL'}
              </div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                Admissibility threshold: 85%
              </div>
            </div>
            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">SUPPRESSION RISK</div>
              <div className={`text-2xl font-bold ${
                excludedCount > 0 ? 'text-[#ef4444]' : warningCount > 0 ? 'text-[#f59e0b]' : 'text-[#00daf3]'
              }`}>
                {suppressionPercent}% {excludedCount > 0 ? 'TAINT DETECTED' : warningCount > 0 ? 'AT RISK' : 'ZERO TAINT'}
              </div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                Fruit of poisonous tree analysis
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {constitutionalItems.map((item: ConstitutionalAuditItem) => {
              const statusCfg = getStatusBadge(item.status);
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-xl border border-[var(--theme-border-subtle)] bg-[var(--theme-bg-card)] backdrop-blur-md shadow-sm space-y-3 hover:border-[#00daf3]/40 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#00daf3]">{item.amendment}</span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-medium ${statusCfg.badge}`}>
                        {item.status}
                      </span>
                      {item.evidenceId && (
                        <span className="text-[10px] font-mono bg-[var(--theme-bg-elevated)] text-[var(--theme-text-muted)] px-2 py-0.5 rounded border border-[var(--theme-border-subtle)]">
                          EVID: {item.evidenceId}
                        </span>
                      )}
                      {item.warrantRef && (
                        <span className="text-[10px] font-mono bg-[#00daf3]/10 text-[#00daf3] px-2 py-0.5 rounded border border-[#00daf3]/20">
                          WARRANT: #{item.warrantRef}
                        </span>
                      )}
                    </div>
                    {statusCfg.admissibility}
                  </div>

                  <div>
                    <h3 className="font-semibold text-sm text-[var(--theme-text-primary)] mb-1">{item.title}</h3>
                    <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">{item.description}</p>
                  </div>

                  {item.mitigation && (
                    <div className="pt-2 border-t border-[var(--theme-border-subtle)] flex items-start space-x-2 text-xs">
                      <span className="text-[10px] font-mono uppercase text-[#00daf3] shrink-0 pt-0.5">Mitigation:</span>
                      <span className="text-xs text-[var(--theme-text-secondary)]">{item.mitigation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Merkle Root Header Card */}
          <div className="p-4 rounded-xl border border-[var(--theme-border-subtle)] bg-[var(--theme-bg-card)] backdrop-blur-md shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#00daf3]">Current Merkle Root</span>
                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border font-semibold ${
                  isMerkleVerified 
                    ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30' 
                    : 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30'
                }`}>
                  {isMerkleVerified ? 'CHAIN ATTESTED' : 'UNVERIFIED'}
                </span>
              </div>
              <div className="font-mono text-xs text-[var(--theme-text-primary)] truncate bg-[var(--theme-bg-surface)] px-2.5 py-1.5 rounded border border-[var(--theme-border-subtle)]" title={metadata.currentMerkleRoot}>
                {metadata.currentMerkleRoot}
              </div>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <button
                onClick={handleVerify}
                disabled={isVerifying}
                className="px-4 py-2 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs rounded-lg flex items-center space-x-2 transition-all shadow-md disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                <span>{isVerifying ? 'Attesting Chain...' : 'Verify Root Hash'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {merkleBlocks.map((block: MerkleDAGBlock) => {
              const statusBadgeColor = 
                block.status === 'CRYPTOGRAPHICALLY_VERIFIED'
                  ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30'
                  : block.status === 'EXCLUSIONARY_TAINT'
                  ? 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30'
                  : 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30';

              return (
                <div
                  key={block.blockIndex}
                  className="p-4 rounded-xl border border-[var(--theme-border-subtle)] bg-[var(--theme-bg-card)] backdrop-blur-md shadow-sm space-y-3 font-mono text-xs hover:border-[#00daf3]/40 transition-all"
                >
                  <div className="flex items-center justify-between border-b border-[var(--theme-border-subtle)] pb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-[#00daf3] font-bold">BLOCK #{block.blockIndex}</span>
                      {block.evidenceId && (
                        <span className="text-[10px] text-[var(--theme-text-muted)] bg-[var(--theme-bg-elevated)] px-1.5 py-0.5 rounded border border-[var(--theme-border-subtle)]">
                          {block.evidenceId}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${statusBadgeColor}`}>
                      {block.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="text-[var(--theme-text-muted)] flex items-start justify-between gap-2">
                      <span className="text-[var(--theme-text-dim)] shrink-0">ACTION:</span>
                      <span className="text-[#00daf3] truncate font-medium">{block.action}</span>
                    </div>
                    <div className="text-[var(--theme-text-muted)] flex items-start justify-between gap-2">
                      <span className="text-[var(--theme-text-dim)] shrink-0">ACTOR:</span>
                      <span className="text-[var(--theme-text-primary)] truncate font-sans text-xs">{block.actor}</span>
                    </div>
                    <div className="text-[var(--theme-text-muted)] flex items-start justify-between gap-2">
                      <span className="text-[var(--theme-text-dim)] shrink-0">BLOCK HASH:</span>
                      <span className="text-[var(--theme-text-primary)] truncate" title={block.blockHash}>{block.blockHash.slice(0, 18)}...{block.blockHash.slice(-8)}</span>
                    </div>
                    <div className="text-[var(--theme-text-muted)] flex items-start justify-between gap-2">
                      <span className="text-[var(--theme-text-dim)] shrink-0">PREV HASH:</span>
                      <span className="text-[var(--theme-text-dim)] truncate" title={block.previousHash}>{block.previousHash.slice(0, 18)}...{block.previousHash.slice(-8)}</span>
                    </div>
                    {block.signature && (
                      <div className="text-[var(--theme-text-muted)] flex items-start justify-between gap-2">
                        <span className="text-[var(--theme-text-dim)] shrink-0">SIGNATURE:</span>
                        <span className="text-[#8b5cf6] truncate" title={block.signature}>{block.signature}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[var(--theme-border-subtle)] text-[10px] text-[var(--theme-text-dim)] flex items-center justify-between">
                    <span>Timestamp: {block.timestamp}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

