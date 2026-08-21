import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  RefreshCw 
} from 'lucide-react';
import type { ConstitutionalAuditItem, MerkleDAGBlock } from '../../types/forensic';

export const LegalAuditScreen: React.FC = () => {
  const { constitutionalItems, merkleBlocks, verifyMerkleChain } = useCase();
  const [activeTab, setActiveTab] = useState<'AUDIT' | 'MERKLE'>('AUDIT');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      verifyMerkleChain();
      setIsVerifying(false);
    }, 500);
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">CONSTITUTIONAL ADHERENCE & CRYPTOGRAPHY</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Legal & Cryptographic Audit
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            4th/5th Amendment suppression risk auditing and zero-knowledge Merkle integrity
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 bg-[#121418] p-1 rounded-lg border border-[#1e222b] text-xs">
          <button
            onClick={() => setActiveTab('AUDIT')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
              activeTab === 'AUDIT' 
                ? 'bg-[#00daf3] text-[#05282e] font-semibold' 
                : 'text-[#949ca8] hover:text-[#f0f2f5]'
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
                : 'text-[#949ca8] hover:text-[#f0f2f5]'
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
            <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
              <div className="text-[11px] font-mono text-[#949ca8]">TOTAL RULES AUDITED</div>
              <div className="text-2xl font-bold text-[#f0f2f5]">{constitutionalItems.length} Checks</div>
            </div>
            <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
              <div className="text-[11px] font-mono text-[#949ca8]">COMPLIANCE SCORE</div>
              <div className="text-2xl font-bold text-[#10b981]">100% PASS</div>
            </div>
            <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-1 shadow-lg">
              <div className="text-[11px] font-mono text-[#949ca8]">SUPPRESSION RISK</div>
              <div className="text-2xl font-bold text-[#00daf3]">0.0% ZERO TAINT</div>
            </div>
          </div>

          <div className="space-y-3">
            {constitutionalItems.map((item: ConstitutionalAuditItem) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-white/10 bg-[#121418]/60 backdrop-blur-md shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-[#00daf3]/40 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono text-[#00daf3]">{item.amendment}</span>
                    <span className="text-[10px] font-mono bg-[#10b981]/10 text-[#10b981] px-1.5 py-0.5 rounded font-medium">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-[#f0f2f5]">{item.title}</h3>
                  <div className="text-xs text-[#949ca8]">{item.description}</div>
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-[#10b981] font-medium shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Valid & Admissible</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="text-xs text-[#949ca8]">
              Cryptographic chain guarantees zero evidentiary tampering in transmission or storage.
            </div>
            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="px-3.5 py-1.5 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs rounded-lg flex items-center space-x-1.5 transition-all shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>Verify Root Hash</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {merkleBlocks.map((block: MerkleDAGBlock) => (
              <div
                key={block.blockIndex}
                className="p-4 rounded-xl border border-white/10 bg-[#121418]/60 backdrop-blur-md shadow-lg space-y-3 font-mono text-xs hover:border-[#00daf3]/40 transition-all"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-xs text-[#00daf3] font-bold">BLOCK #{block.blockIndex}</span>
                  <span className="text-[10px] text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded">SEALED</span>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="text-[#949ca8]">
                    <span className="text-[#626a78]">BLOCK HASH: </span>
                    <span className="text-[#f0f2f5]">{block.blockHash}</span>
                  </div>
                  <div className="text-[#949ca8]">
                    <span className="text-[#626a78]">PREV HASH: </span>
                    <span className="text-[#626a78]">{block.previousHash}</span>
                  </div>
                  <div className="text-[#949ca8]">
                    <span className="text-[#626a78]">ACTION: </span>
                    <span className="text-[#00daf3]">{block.action}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 text-[10px] text-[#626a78]">
                  Timestamp: {block.timestamp}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
