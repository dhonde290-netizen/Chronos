import React, { useState, useMemo } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  RefreshCw,
  AlertTriangle,
  AlertOctagon,
  Link2,
  ArrowDown
} from 'lucide-react';
import type { ConstitutionalAuditItem, MerkleDAGBlock } from '../../types/forensic';

const SHA256_HEX_REGEX = /^[0-9a-fA-F]{64}$/;
const GENESIS_ZERO_HASH_REGEX = /^0{64}$/;

export const LegalAuditScreen: React.FC = () => {
  const { constitutionalItems, merkleBlocks, metadata, evidence } = useCase();
  const [activeTab, setActiveTab] = useState<'AUDIT' | 'MERKLE'>('AUDIT');
  const [auditedCaseSignature, setAuditedCaseSignature] = useState<string | null>(null);

  const currentCaseSignature = `${metadata.id}:${merkleBlocks.length}:${metadata.currentMerkleRoot}`;
  const hasRunAudit = auditedCaseSignature === currentCaseSignature;

  // Deterministic structural, format, reference, and root consistency checks.
  // Stored blocks do not define a canonical serialization payload for SHA-256
  // blockHash recomputation, so checks strictly distinguish structural/pointer integrity
  // from full cryptographic payload verification.
  const chainAnalysis = useMemo(() => {
    const isRootHashFormatValid = SHA256_HEX_REGEX.test(metadata.currentMerkleRoot);

    const nodes = merkleBlocks.map((block: MerkleDAGBlock, index: number) => {
      const isGenesis = index === 0;
      const parentBlock = index > 0 ? merkleBlocks[index - 1] : null;
      const isBlockIndexSequential = block.blockIndex === index + 1;
      const isBlockHashFormatValid = SHA256_HEX_REGEX.test(block.blockHash);
      const isGenesisZeroHash = GENESIS_ZERO_HASH_REGEX.test(block.previousHash);
      const isPreviousHashFormatValid = isGenesis
        ? isGenesisZeroHash
        : SHA256_HEX_REGEX.test(block.previousHash);

      const isParentLinkValid = isGenesis
        ? isGenesisZeroHash
        : Boolean(
            parentBlock &&
            isPreviousHashFormatValid &&
            parentBlock.blockHash === block.previousHash &&
            block.blockHash !== block.previousHash
          );

      const isHead = index === merkleBlocks.length - 1;
      const matchesCaseRoot =
        isHead &&
        isRootHashFormatValid &&
        isBlockHashFormatValid &&
        block.blockHash === metadata.currentMerkleRoot;

      const isGenesisSentinel = block.evidenceId === 'GENESIS';
      const linkedEvidence = evidence.find(e => e.id === block.evidenceId) || null;
      const hasValidEvidenceRef = isGenesisSentinel ? isGenesis : linkedEvidence !== null;

      const isLinkedEvidenceHashFormatValid = linkedEvidence
        ? SHA256_HEX_REGEX.test(linkedEvidence.hash)
        : true;
      const doesBlockHashEqualEvidenceHash = linkedEvidence
        ? linkedEvidence.hash === block.blockHash
        : true;
      const hasEvidenceHashWarning = Boolean(
        linkedEvidence && (!isLinkedEvidenceHashFormatValid || !doesBlockHashEqualEvidenceHash)
      );

      let evidenceWarningDetail: string | null = null;
      if (linkedEvidence) {
        if (!isLinkedEvidenceHashFormatValid) {
          evidenceWarningDetail = `Evidence hash format invalid (${linkedEvidence.hash.length} chars, expected 64 hex) and differs from blockHash`;
        } else if (!doesBlockHashEqualEvidenceHash) {
          evidenceWarningDetail = 'Evidence item hash differs from blockHash (no canonical payload derivation defined)';
        }
      }

      const isTainted = block.status === 'EXCLUSIONARY_TAINT';
      const isBlockStructurallyValid =
        isBlockIndexSequential &&
        isBlockHashFormatValid &&
        isParentLinkValid &&
        hasValidEvidenceRef &&
        !isTainted;

      const actionParts = block.action.split('//').map(s => s.trim());
      const operationType = (actionParts[0] || 'CUSTODY_EVENT').replace(/_/g, ' ');
      const actionSummary = actionParts[1] || actionParts[0] || block.action;

      return {
        block,
        isGenesis,
        isHead,
        parentBlock,
        isBlockIndexSequential,
        isBlockHashFormatValid,
        isPreviousHashFormatValid,
        isParentLinkValid,
        matchesCaseRoot,
        isGenesisSentinel,
        linkedEvidence,
        hasValidEvidenceRef,
        hasEvidenceHashWarning,
        evidenceWarningDetail,
        isTainted,
        isBlockStructurallyValid,
        operationType,
        actionSummary,
      };
    });

    const verifiedLinksCount = nodes.filter(
      n => n.isParentLinkValid && n.isBlockIndexSequential && n.isBlockHashFormatValid
    ).length;
    const allLinksIntact = nodes.length > 0 && verifiedLinksCount === nodes.length;
    const allEvidenceRefsExist = nodes.length > 0 && nodes.every(n => n.hasValidEvidenceRef);
    const headNode = nodes[nodes.length - 1] || null;
    const rootHashMatchesHead = Boolean(headNode && headNode.matchesCaseRoot);
    const taintedCount = nodes.filter(n => n.isTainted).length;
    const evidenceWarningCount = nodes.filter(n => n.hasEvidenceHashWarning).length;

    const isStructuralIntegrityPass =
      nodes.length > 0 &&
      allLinksIntact &&
      allEvidenceRefsExist &&
      rootHashMatchesHead &&
      taintedCount === 0;

    return {
      nodes,
      isRootHashFormatValid,
      verifiedLinksCount,
      allLinksIntact,
      allEvidenceRefsExist,
      rootHashMatchesHead,
      taintedCount,
      evidenceWarningCount,
      isStructuralIntegrityPass,
    };
  }, [merkleBlocks, metadata.currentMerkleRoot, evidence]);

  const handleVerify = () => {
    setAuditedCaseSignature(currentCaseSignature);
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
    <div className="flex-1 bg-transparent p-3 sm:p-5 md:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Constitutional Adherence & Custody Ledger</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Legal & Cryptographic Audit
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Statutory (BSA / IEA 65B, Art 20(3) & IT Act) compliance auditing and Merkle-DAG chain integrity
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 bg-[var(--theme-bg-surface)] p-1 rounded-lg border border-[var(--theme-border-grid)] text-xs self-start sm:self-auto shrink-0">
          <button
            onClick={() => setActiveTab('AUDIT')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'AUDIT' 
                ? 'bg-[#00daf3] text-[#05282e] font-semibold' 
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Statutory Rules</span>
          </button>
          <button
            onClick={() => setActiveTab('MERKLE')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 cursor-pointer ${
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">TOTAL RULES AUDITED</div>
              <div className="text-2xl font-bold text-[var(--theme-text-primary)]">{totalItems} Checks</div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                {compliantCount} pass | {warningCount} warning | {excludedCount} excluded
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
          {/* Chain Integrity Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">CHAIN LENGTH</div>
              <div className="text-2xl font-bold text-[var(--theme-text-primary)]">
                {merkleBlocks.length} {merkleBlocks.length === 1 ? 'Block' : 'Blocks'}
              </div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                {merkleBlocks.length > 0
                  ? `Genesis #1 -> Head #${merkleBlocks[merkleBlocks.length - 1].blockIndex}`
                  : 'No blocks recorded'}
              </div>
            </div>

            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">HASH LINK CONTINUITY</div>
              <div className={`text-2xl font-bold ${
                chainAnalysis.allLinksIntact ? 'text-[#10b981]' : 'text-[#ef4444]'
              }`}>
                {chainAnalysis.verifiedLinksCount}/{merkleBlocks.length} {chainAnalysis.allLinksIntact ? 'INTACT' : 'BROKEN'}
              </div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                64-hex format, sequential index & parent pointer checks
              </div>
            </div>

            <div className="bg-[var(--theme-bg-card)] backdrop-blur-md border border-[var(--theme-border-subtle)] p-4 rounded-xl space-y-1 shadow-sm">
              <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">STRUCTURAL & ROOT STATUS</div>
              <div className={`text-2xl font-bold ${
                !chainAnalysis.isStructuralIntegrityPass
                  ? 'text-[#ef4444]'
                  : chainAnalysis.evidenceWarningCount > 0
                  ? 'text-[#f59e0b]'
                  : 'text-[#00daf3]'
              }`}>
                {!chainAnalysis.isStructuralIntegrityPass
                  ? chainAnalysis.taintedCount > 0
                    ? `${chainAnalysis.taintedCount} TAINTED`
                    : !chainAnalysis.rootHashMatchesHead
                    ? 'ROOT MISMATCH'
                    : 'CHECK FAILED'
                  : chainAnalysis.evidenceWarningCount > 0
                  ? `${chainAnalysis.evidenceWarningCount} HASH WARNING${chainAnalysis.evidenceWarningCount > 1 ? 'S' : ''}`
                  : 'LINKS & ROOT OK'}
              </div>
              <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">
                {!chainAnalysis.isRootHashFormatValid
                  ? 'Case Merkle root is not a valid 64-char SHA-256 hex string'
                  : !chainAnalysis.rootHashMatchesHead
                  ? 'Head block hash does not match case Merkle root'
                  : !chainAnalysis.allEvidenceRefsExist
                  ? 'One or more blocks reference missing evidence records'
                  : 'Head matches root | Canonical payload hash not recomputed'}
              </div>
            </div>
          </div>

          {/* Active Merkle Root & Verification Control */}
          <div className="p-4 rounded-xl border border-[var(--theme-border-subtle)] bg-[var(--theme-bg-card)] backdrop-blur-md shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#00daf3] font-semibold">
                  Case Merkle Root (SHA-256)
                </span>
                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border font-semibold ${
                  !chainAnalysis.isStructuralIntegrityPass
                    ? 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30'
                    : chainAnalysis.evidenceWarningCount > 0
                    ? 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30'
                    : 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30'
                }`}>
                  {!chainAnalysis.isStructuralIntegrityPass
                    ? 'STRUCTURAL CHECK FAILED'
                    : chainAnalysis.evidenceWarningCount > 0
                    ? 'LINKS OK | EVIDENCE HASH WARNING'
                    : 'POINTERS & ROOT MATCHED'}
                </span>
                {hasRunAudit && (
                  <span className={`text-[10px] font-mono flex items-center space-x-1 ${
                    !chainAnalysis.isStructuralIntegrityPass
                      ? 'text-[#ef4444]'
                      : chainAnalysis.evidenceWarningCount > 0
                      ? 'text-[#f59e0b]'
                      : 'text-[#10b981]'
                  }`}>
                    {!chainAnalysis.isStructuralIntegrityPass ? (
                      <>
                        <AlertOctagon className="w-3 h-3 shrink-0" />
                        <span>Check failed: broken pointer, invalid hash format, missing evidence ref, or root mismatch</span>
                      </>
                    ) : chainAnalysis.evidenceWarningCount > 0 ? (
                      <>
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>
                          Links & root matched | {chainAnalysis.evidenceWarningCount} evidence hash warning (payloads not recomputed)
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <span>Structural links & root matched (canonical block payloads not recomputed)</span>
                      </>
                    )}
                  </span>
                )}
              </div>
              <div
                className="font-mono text-xs text-[var(--theme-text-primary)] break-all bg-[var(--theme-bg-surface)] px-3 py-2 rounded-lg border border-[var(--theme-border-subtle)]"
                title={metadata.currentMerkleRoot}
              >
                {metadata.currentMerkleRoot}
              </div>
            </div>

            <div className="flex items-center space-x-3 shrink-0 w-full sm:w-auto">
              <button
                onClick={handleVerify}
                className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs rounded-lg flex items-center space-x-2 transition-all shadow-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{hasRunAudit ? 'Re-Run Link & Root Check' : 'Run Link & Root Check'}</span>
              </button>
            </div>
          </div>

          {/* Sequential Custody Chain */}
          <div className="space-y-0">
            {chainAnalysis.nodes.map((node, idx) => {
              const {
                block,
                isGenesis,
                isHead,
                parentBlock,
                isBlockIndexSequential,
                isBlockHashFormatValid,
                isParentLinkValid,
                matchesCaseRoot,
                isGenesisSentinel,
                linkedEvidence,
                hasEvidenceHashWarning,
                evidenceWarningDetail,
                isTainted,
                isBlockStructurallyValid,
                operationType,
                actionSummary,
              } = node;

              const statusBadgeColor = isTainted || !isBlockStructurallyValid
                ? 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30'
                : hasEvidenceHashWarning || block.status === 'PENDING_ATTESTATION'
                ? 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30'
                : 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30';

              const statusLabel = isTainted
                ? 'EXCLUSIONARY TAINT'
                : !isBlockStructurallyValid
                ? 'INTEGRITY FAILURE'
                : hasEvidenceHashWarning
                ? 'LINK OK | HASH WARNING'
                : block.status === 'PENDING_ATTESTATION'
                ? 'PENDING ATTESTATION'
                : 'POINTER & FORMAT OK';

              return (
                <React.Fragment key={`${block.blockIndex}-${idx}`}>
                  {/* Parent-to-Child Hash Link Connector */}
                  {idx > 0 && (
                    <div className="flex items-center space-x-3 pl-6 py-2">
                      <div className="flex flex-col items-center">
                        <div className={`w-px h-2 ${isParentLinkValid ? 'bg-[#10b981]/50' : 'bg-[#ef4444]/50'}`} />
                        <ArrowDown className={`w-3.5 h-3.5 ${isParentLinkValid ? 'text-[#10b981]' : 'text-[#ef4444]'}`} />
                      </div>
                      <div className={`inline-flex items-center space-x-1.5 text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
                        isParentLinkValid
                          ? 'bg-[#10b981]/5 text-[#10b981] border-[#10b981]/25'
                          : 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30'
                      }`}>
                        <Link2 className="w-3 h-3" />
                        <span>
                          {isParentLinkValid
                            ? `Parent Hash matches Block #${parentBlock?.blockIndex} (${block.previousHash.slice(0, 10)}...${block.previousHash.slice(-6)})`
                            : `Broken hash link from Block #${parentBlock?.blockIndex}`}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Custody Block Node Card */}
                  <div className="p-5 rounded-xl border border-[var(--theme-border-subtle)] bg-[var(--theme-bg-card)] backdrop-blur-md shadow-sm space-y-4 hover:border-[#00daf3]/40 transition-all">
                    {/* Block Top Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--theme-border-subtle)] pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-[#00daf3] font-bold">
                          BLOCK #{block.blockIndex}
                        </span>
                        {!isBlockIndexSequential && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/30 font-semibold">
                            INDEX OUT OF SEQUENCE (EXPECTED #{idx + 1})
                          </span>
                        )}
                        {isGenesis && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/25 font-semibold">
                            GENESIS
                          </span>
                        )}
                        {isHead && (
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
                            matchesCaseRoot
                              ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/25'
                              : 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30'
                          }`}>
                            {matchesCaseRoot ? 'CHAIN HEAD | ROOT MATCH' : 'CHAIN HEAD | ROOT MISMATCH'}
                          </span>
                        )}
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--theme-bg-elevated)] text-[var(--theme-text-secondary)] border border-[var(--theme-border-subtle)]">
                          {operationType}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2.5">
                        <span className="text-[11px] font-mono text-[var(--theme-text-dim)]">
                          {block.timestamp}
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${statusBadgeColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                    </div>

                    {/* Block Action & Custody Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                      <div className="space-y-1">
                        <div className="text-[10px] font-mono uppercase text-[var(--theme-text-dim)]">
                          Custody Event
                        </div>
                        <div className="text-sm font-semibold text-[var(--theme-text-primary)]">
                          {actionSummary}
                        </div>
                        <div className="text-xs text-[var(--theme-text-muted)]">
                          Actor: <span className="text-[var(--theme-text-secondary)] font-medium">{block.actor}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] font-mono uppercase text-[var(--theme-text-dim)]">
                          Linked Evidence Record
                        </div>
                        {linkedEvidence ? (
                          <div className="space-y-1">
                            <div className="text-xs font-semibold text-[var(--theme-text-primary)]">
                              {linkedEvidence.title}
                            </div>
                            <div className="text-[11px] font-mono text-[var(--theme-text-muted)]">
                              {block.evidenceId} | {linkedEvidence.tagNumber}
                            </div>
                            {hasEvidenceHashWarning && evidenceWarningDetail && (
                              <div className="flex items-start space-x-1.5 text-[10px] font-mono text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/25 rounded px-2 py-1">
                                <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                                <span>{evidenceWarningDetail}</span>
                              </div>
                            )}
                          </div>
                        ) : isGenesisSentinel && isGenesis ? (
                          <div className="text-xs font-mono text-[var(--theme-text-secondary)]">
                            GENESIS (Docket Initialization Anchor)
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1.5 text-xs font-mono text-[#ef4444]">
                            <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
                            <span>Unresolved Evidence ID: {block.evidenceId || 'MISSING'}</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] font-mono uppercase text-[var(--theme-text-dim)]">
                          Custodian Signature (Declared)
                        </div>
                        <div
                          className="text-[11px] font-mono text-[var(--theme-text-secondary)] truncate bg-[var(--theme-bg-surface)] px-2.5 py-1 rounded border border-[var(--theme-border-subtle)]"
                          title={block.signature}
                        >
                          {block.signature || 'Unsigned'}
                        </div>
                      </div>
                    </div>

                    {/* Cryptographic Hash Pointers */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div className="bg-[var(--theme-bg-surface)] p-2.5 rounded-lg border border-[var(--theme-border-subtle)] space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-[var(--theme-text-dim)] uppercase">Parent Block Hash (Prev)</span>
                          <span className={isParentLinkValid ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                            {isGenesis
                              ? isParentLinkValid
                                ? 'Genesis 64-Zero Hash'
                                : 'Invalid Genesis Zero-Hash'
                              : isParentLinkValid
                              ? `Matches Block #${parentBlock?.blockIndex}`
                              : 'Link Mismatch'}
                          </span>
                        </div>
                        <div
                          className="font-mono text-[11px] text-[var(--theme-text-muted)] truncate"
                          title={block.previousHash}
                        >
                          {block.previousHash}
                        </div>
                      </div>

                      <div className="bg-[var(--theme-bg-surface)] p-2.5 rounded-lg border border-[var(--theme-border-subtle)] space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-[var(--theme-text-dim)] uppercase">Block SHA-256 Hash</span>
                          {!isBlockHashFormatValid ? (
                            <span className="text-[#ef4444] font-semibold">Invalid 64-Hex Format</span>
                          ) : isHead ? (
                            <span className={matchesCaseRoot ? 'text-[#00daf3] font-semibold' : 'text-[#ef4444] font-semibold'}>
                              {matchesCaseRoot ? 'Matches Case Root' : 'Case Root Mismatch'}
                            </span>
                          ) : (
                            <span className="text-[#10b981]">64-Hex Format OK</span>
                          )}
                        </div>
                        <div
                          className="font-mono text-[11px] text-[var(--theme-text-primary)] truncate"
                          title={block.blockHash}
                        >
                          {block.blockHash}
                        </div>
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
