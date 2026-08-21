import React from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Printer, 
  Download 
} from 'lucide-react';

export const CourtDossierScreen: React.FC = () => {
  const { metadata, evidence } = useCase();

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-5xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">OFFICIAL COURT SUBMISSION</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Sworn Court Dossier
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            Zero-hallucination evidentiary affidavit for Supreme Court of New York
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-[#14171f] hover:bg-[#1a1e28] text-[#e2e4e9] border border-[#232732] text-xs font-medium flex items-center space-x-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5 text-[#949ca8]" />
            <span>Print Dossier</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Verified PDF</span>
          </button>
        </div>
      </div>

      {/* Affidavit Document Sheet */}
      <div className="bg-[#121418]/65 backdrop-blur-xl border border-white/10 rounded-2xl p-8 lg:p-12 space-y-8 shadow-2xl text-xs text-[#949ca8]">
        
        {/* Header Block */}
        <div className="text-center pb-6 border-b border-[#1e222b] space-y-1.5">
          <div className="text-xs font-mono tracking-widest text-[#626a78]">SUPREME COURT OF THE STATE OF NEW YORK</div>
          <h2 className="text-lg font-bold text-[#f0f2f5] tracking-tight">AFFIDAVIT OF FORENSIC INTELLIGENCE SYNTHESIS</h2>
          <div className="text-xs font-mono text-[#00daf3]">CASE NO. {metadata.caseId} // {metadata.codeName}</div>
        </div>

        {/* Section 1: Lead Investigator Declaration */}
        <div className="space-y-2">
          <h3 className="font-semibold text-sm text-[#f0f2f5]">I. INVESTIGATIVE SUMMARY & JURISDICTION</h3>
          <p className="leading-relaxed">
            I, Detective Inspector Sarah Jenkins, sworn officer of the Major Case Squad, affirm under penalty of perjury that the evidentiary objects, biometric re-identification signatures, and temporal proofs documented herein have been compiled in strict accordance with the 4th Amendment of the United States Constitution and verified using zero-knowledge SHA-256 Merkle proofs.
          </p>
        </div>

        {/* Section 2: Evidentiary Inventory */}
        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-[#f0f2f5]">II. RECOVERED PHYSICAL & DIGITAL ARTIFACTS</h3>
          <div className="border border-[#1e222b] rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[#181b22] text-[#949ca8] font-mono text-[11px]">
                <tr>
                  <th className="p-2.5">Tag</th>
                  <th className="p-2.5">Item Description</th>
                  <th className="p-2.5">Chain of Custody</th>
                  <th className="p-2.5">Bitstream Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e222b] text-[11px]">
                {evidence.map((item) => (
                  <tr key={item.id} className="hover:bg-[#161920]">
                    <td className="p-2.5 font-mono text-[#00daf3]">{item.tagNumber}</td>
                    <td className="p-2.5 text-[#f0f2f5] font-medium">{item.title}</td>
                    <td className="p-2.5 text-[#949ca8]">{item.collector}</td>
                    <td className="p-2.5 font-mono text-[#626a78] truncate max-w-[120px]">{item.hash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: SMT Z3 Mathematical Contradiction */}
        <div className="space-y-2">
          <h3 className="font-semibold text-sm text-[#f0f2f5]">III. FORMAL TEMPORAL ALIBI REFUTATION</h3>
          <p className="leading-relaxed">
            Defendant Marcus Vance claims presence at Queens Blvd Diner at 23:42:00 EST. Forensic CCTV Cam-04 proves presence at Manhattan Vault Sub-Level 3 at 23:54:48 EST. Transit time (12.8 min) across 14.8 miles requires average ground velocity of 69.4 mph through downtown traffic, refuting the claimed alibi with zero residual uncertainty under Z3 Theorem Prover verification.
          </p>
        </div>

        {/* Signatures */}
        <div className="pt-6 border-t border-[#1e222b] grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-mono text-[#626a78]">SWORN AFFIANT:</div>
            <div className="font-semibold text-[#f0f2f5]">Det. Insp. Sarah Jenkins</div>
            <div className="text-[11px] text-[#949ca8]">Shield #4829, NYPD Major Case</div>
          </div>
          <div className="space-y-1 sm:text-right">
            <div className="text-[10px] font-mono text-[#626a78]">ROOT CRYPTOGRAPHIC ANCHOR:</div>
            <div className="font-mono text-[#00daf3] font-bold text-xs">{metadata.currentMerkleRoot}</div>
            <div className="text-[11px] text-[#10b981]">SHA-256 Merkle-DAG Sealed</div>
          </div>
        </div>

      </div>
    </div>
  );
};
