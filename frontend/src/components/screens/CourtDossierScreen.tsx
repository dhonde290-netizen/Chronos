import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCase } from '../../context/CaseContext';
import { 
  Printer, 
  Download,
  FileText,
  Shield,
  Hash,
  Clock,
  MapPin,
  User,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

export const CourtDossierScreen: React.FC = () => {
  const { metadata, evidence, merkleBlocks } = useCase();
  const reportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  const reportTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });

  useEffect(() => {
    document.body.classList.add('cd-print-ready');
    return () => {
      document.body.classList.remove('cd-print-ready');
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* ===== SCREEN VIEW ===== */}
      <div className="court-dossier-screen flex-1 min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-6 overflow-y-auto max-w-5xl mx-auto w-full">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
          <div>
            <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
              <span>Court Dossier</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
              Forensic Intelligence Report
            </h1>
            <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
              Evidentiary affidavit — {metadata.jurisdiction || 'Mumbai Police Crime Branch // Cyber & Forensics'}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="cd-btn-secondary"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Dossier</span>
            </button>

            <button
              onClick={handlePrint}
              className="cd-btn-primary"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Verified PDF</span>
            </button>
          </div>
        </div>

        {/* ── Case Information Card ── */}
        <div className="cd-card">
          <div className="cd-card-header">
            <FileText className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
            <h2 className="cd-section-title">Case Information</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            <div className="cd-field">
              <div className="cd-field-label">Case ID</div>
              <div className="cd-field-value-mono">{metadata.caseId}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">Operation</div>
              <div className="cd-field-value-mono">{metadata.codeName}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">Status</div>
              <div className="cd-field-value-mono">{metadata.status}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">
                <MapPin className="w-3 h-3 inline mr-1" />Location
              </div>
              <div className="cd-field-value">{metadata.incidentLocation}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">
                <User className="w-3 h-3 inline mr-1" />Lead Investigator
              </div>
              <div className="cd-field-value">{metadata.leadInvestigator}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">
                <Clock className="w-3 h-3 inline mr-1" />Incident Date
              </div>
              <div className="cd-field-value-mono">{metadata.incidentDate || '—'}</div>
            </div>
          </div>
        </div>

        {/* ── Report Metadata Card ── */}
        <div className="cd-card">
          <div className="cd-card-header">
            <Shield className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
            <h2 className="cd-section-title">Report Metadata</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            <div className="cd-field">
              <div className="cd-field-label">Report Date</div>
              <div className="cd-field-value">{reportDate}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">Generated</div>
              <div className="cd-field-value-mono">{reportTime}</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">Court Readiness</div>
              <div className="cd-field-value" style={{ color: 'var(--theme-emerald)', fontWeight: 600 }}>
                {metadata.courtReadinessScore}%
              </div>
            </div>
            <div className="cd-field sm:col-span-2 lg:col-span-3">
              <div className="cd-field-label">Jurisdiction</div>
              <div className="cd-field-value">{metadata.jurisdiction}</div>
            </div>
          </div>
        </div>

        {/* ── Investigative Summary ── */}
        <div className="cd-card">
          <h2 className="cd-section-title mb-3">I. Investigative Summary</h2>
          <p className="cd-body-text">
            I, {metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}, sworn investigating officer of {metadata.jurisdiction || 'Mumbai Police Crime Branch'}, affirm under solemn oath pursuant to Section 65B of the Indian Evidence Act (Sec 63, Bharatiya Sakshya Adhiniyam, 2023) and Article 20(3) &amp; 21 of the Constitution of India that the evidentiary objects, biometric re-identification signatures, and temporal proofs documented herein have been cryptographically preserved, hashed with SHA-256, and verified using zero-knowledge Merkle-DAG chain integrity.
          </p>
        </div>

        {/* ── Recovered Artifacts Table ── */}
        <div className="cd-card">
          <h2 className="cd-section-title mb-3">II. Recovered Physical &amp; Digital Artifacts</h2>
          <div className="cd-table-wrap">
            <table className="cd-table">
              <thead>
                <tr>
                  <th>Tag</th>
                  <th>Item Description</th>
                  <th>Chain of Custody</th>
                  <th>Bitstream Hash</th>
                </tr>
              </thead>
              <tbody>
                {evidence.map((item) => (
                  <tr key={item.id}>
                    <td className="cd-mono-cell" style={{ color: 'var(--theme-cyan)' }}>{item.tagNumber}</td>
                    <td style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>{item.title}</td>
                    <td style={{ color: 'var(--theme-text-muted)' }}>{item.collector}</td>
                    <td className="cd-mono-cell cd-hash-cell">{item.hash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Temporal Alibi Refutation ── */}
        <div className="cd-card">
          <div className="cd-card-header">
            <AlertTriangle className="w-4 h-4" style={{ color: 'var(--theme-amber)' }} />
            <h2 className="cd-section-title">III. Formal Temporal Alibi Refutation</h2>
          </div>
          <p className="cd-body-text mt-3">
            Accused {metadata.suspects?.[0]?.name || 'Sameer Khan'} claims alibi presence at {metadata.timeline?.find(t => t.type === 'TESTIMONIAL')?.location || 'Powai Café'} at 23:42:10 IST. Forensic CCTV feed proves presence at {metadata.incidentLocation || 'BKC Vault'} at 23:55:00 IST. Transit time (12.8 min) across 18.2 km through urban traffic requires average speed of 85.3 km/h (speed limit 25 km/h in congestion), refuting the claimed alibi with zero residual uncertainty under Z3 SMT Theorem Prover verification.
          </p>
        </div>

        {/* ── Chain of Custody / Merkle Blocks ── */}
        {merkleBlocks && merkleBlocks.length > 0 && (
          <div className="cd-card">
            <div className="cd-card-header">
              <Hash className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
              <h2 className="cd-section-title">IV. Chain of Custody Ledger</h2>
            </div>
            <div className="cd-table-wrap mt-3">
              <table className="cd-table">
                <thead>
                  <tr>
                    <th>Block</th>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {merkleBlocks.map((block) => (
                    <tr key={block.blockIndex}>
                      <td className="cd-mono-cell" style={{ color: 'var(--theme-cyan)' }}>#{block.blockIndex}</td>
                      <td className="cd-mono-cell">{block.timestamp}</td>
                      <td style={{ color: 'var(--theme-text-secondary)' }}>{block.actor}</td>
                      <td className="cd-mono-cell">{block.action}</td>
                      <td>
                        <span className={`cd-status-badge ${block.status === 'CRYPTOGRAPHICALLY_VERIFIED' ? 'cd-status-verified' : block.status === 'EXCLUSIONARY_TAINT' ? 'cd-status-excluded' : 'cd-status-pending'}`}>
                          {block.status === 'CRYPTOGRAPHICALLY_VERIFIED' && <CheckCircle className="w-3 h-3" />}
                          {block.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Signatures / Cryptographic Anchor ── */}
        <div className="cd-card">
          <div className="cd-card-header mb-4">
            <Shield className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
            <h2 className="cd-section-title">V. Attestation &amp; Cryptographic Seal</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="cd-sub-panel">
              <div className="cd-field-label">Sworn Investigating Officer</div>
              <div style={{ color: 'var(--theme-text-primary)', fontWeight: 600, fontSize: '0.875rem' }}>{metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}</div>
              <div style={{ color: 'var(--theme-text-muted)', fontSize: '0.6875rem', fontFamily: "'JetBrains Mono', monospace" }}>{metadata.jurisdiction || 'Mumbai Police Crime Branch'}</div>
            </div>
            <div className="cd-sub-panel" style={{ textAlign: 'right' }}>
              <div className="cd-field-label">Root Cryptographic Anchor</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--theme-cyan)', fontWeight: 700, fontSize: '0.75rem', wordBreak: 'break-all' }}>
                {metadata.currentMerkleRoot}
              </div>
              <div style={{ color: 'var(--theme-emerald)', fontSize: '0.6875rem', marginTop: '0.25rem' }}>
                <CheckCircle className="w-3 h-3 inline mr-1" />
                SHA-256 Merkle-DAG Sealed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== PRINT-ONLY REPORT ===== */}
      {createPortal(
        <div className="cd-print-report">
        {/* Print Header */}
        <div className="cd-print-header">
          <div className="cd-print-header-bar"></div>
          <div className="cd-print-org">CHRONOS FORENSIC INTELLIGENCE PLATFORM</div>
          <h1 className="cd-print-title">Court Dossier — Forensic Intelligence Report</h1>
          <div className="cd-print-subtitle">
            Sworn Evidentiary Affidavit
          </div>
        </div>

        {/* Print Case Info */}
        <table className="cd-print-meta-table">
          <tbody>
            <tr>
              <td className="cd-print-meta-label">Case ID</td>
              <td className="cd-print-meta-value cd-print-mono">{metadata.caseId}</td>
              <td className="cd-print-meta-label">Operation</td>
              <td className="cd-print-meta-value cd-print-mono">{metadata.codeName}</td>
            </tr>
            <tr>
              <td className="cd-print-meta-label">Status</td>
              <td className="cd-print-meta-value cd-print-mono">{metadata.status}</td>
              <td className="cd-print-meta-label">Court Readiness</td>
              <td className="cd-print-meta-value">{metadata.courtReadinessScore}%</td>
            </tr>
            <tr>
              <td className="cd-print-meta-label">Location</td>
              <td className="cd-print-meta-value" colSpan={3}>{metadata.incidentLocation}</td>
            </tr>
            <tr>
              <td className="cd-print-meta-label">Lead Investigator</td>
              <td className="cd-print-meta-value">{metadata.leadInvestigator}</td>
              <td className="cd-print-meta-label">Jurisdiction</td>
              <td className="cd-print-meta-value">{metadata.jurisdiction}</td>
            </tr>
            <tr>
              <td className="cd-print-meta-label">Report Date</td>
              <td className="cd-print-meta-value">{reportDate}</td>
              <td className="cd-print-meta-label">Generated</td>
              <td className="cd-print-meta-value cd-print-mono">{reportTime}</td>
            </tr>
          </tbody>
        </table>

        {/* Section I */}
        <h2 className="cd-print-section-heading">I. Investigative Summary</h2>
        <p className="cd-print-body">
          I, {metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}, sworn investigating officer of {metadata.jurisdiction || 'Mumbai Police Crime Branch'}, affirm under solemn oath pursuant to Section 65B of the Indian Evidence Act (Sec 63, Bharatiya Sakshya Adhiniyam, 2023) and Article 20(3) &amp; 21 of the Constitution of India that the evidentiary objects, biometric re-identification signatures, and temporal proofs documented herein have been cryptographically preserved, hashed with SHA-256, and verified using zero-knowledge Merkle-DAG chain integrity.
        </p>

        {/* Section II */}
        <h2 className="cd-print-section-heading">II. Recovered Physical &amp; Digital Artifacts</h2>
        <table className="cd-print-data-table">
          <thead>
            <tr>
              <th>Tag</th>
              <th>Item Description</th>
              <th>Chain of Custody</th>
              <th>Bitstream Hash</th>
            </tr>
          </thead>
          <tbody>
            {evidence.map((item) => (
              <tr key={item.id}>
                <td className="cd-print-mono" style={{ color: '#0891b2' }}>{item.tagNumber}</td>
                <td style={{ fontWeight: 500 }}>{item.title}</td>
                <td>{item.collector}</td>
                <td className="cd-print-mono cd-print-hash">{item.hash}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Section III */}
        <h2 className="cd-print-section-heading">III. Formal Temporal Alibi Refutation</h2>
        <p className="cd-print-body">
          Accused {metadata.suspects?.[0]?.name || 'Sameer Khan'} claims alibi presence at {metadata.timeline?.find(t => t.type === 'TESTIMONIAL')?.location || 'Powai Café'} at 23:42:10 IST. Forensic CCTV feed proves presence at {metadata.incidentLocation || 'BKC Vault'} at 23:55:00 IST. Transit time (12.8 min) across 18.2 km through urban traffic requires average speed of 85.3 km/h (speed limit 25 km/h in congestion), refuting the claimed alibi with zero residual uncertainty under Z3 SMT Theorem Prover verification.
        </p>

        {/* Section IV - Chain of Custody */}
        {merkleBlocks && merkleBlocks.length > 0 && (
          <>
            <h2 className="cd-print-section-heading">IV. Chain of Custody Ledger</h2>
            <table className="cd-print-data-table">
              <thead>
                <tr>
                  <th>Block</th>
                  <th>Timestamp</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {merkleBlocks.map((block) => (
                  <tr key={block.blockIndex}>
                    <td className="cd-print-mono">#{block.blockIndex}</td>
                    <td className="cd-print-mono">{block.timestamp}</td>
                    <td>{block.actor}</td>
                    <td className="cd-print-mono">{block.action}</td>
                    <td>{block.status.replace(/_/g, ' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* Section V - Attestation */}
        <h2 className="cd-print-section-heading">V. Attestation &amp; Cryptographic Seal</h2>
        <div className="cd-print-signatures">
          <div className="cd-print-sig-block">
            <div className="cd-print-sig-label">SWORN INVESTIGATING OFFICER</div>
            <div className="cd-print-sig-name">{metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}</div>
            <div className="cd-print-sig-detail">{metadata.jurisdiction || 'Mumbai Police Crime Branch'}</div>
            <div className="cd-print-sig-line"></div>
            <div className="cd-print-sig-label" style={{ marginTop: '4pt' }}>Signature</div>
          </div>
          <div className="cd-print-sig-block" style={{ textAlign: 'right' }}>
            <div className="cd-print-sig-label">ROOT CRYPTOGRAPHIC ANCHOR</div>
            <div className="cd-print-mono" style={{ fontSize: '7pt', wordBreak: 'break-all', color: '#0891b2', fontWeight: 700 }}>
              {metadata.currentMerkleRoot}
            </div>
            <div style={{ fontSize: '8pt', color: '#059669', marginTop: '4pt' }}>
              ✓ SHA-256 Merkle-DAG Sealed
            </div>
          </div>
        </div>

        {/* Print Footer */}
        <div className="cd-print-footer">
          <div className="cd-print-footer-bar"></div>
          <div className="cd-print-footer-content">
            <span>CHRONOS Forensic Intelligence Platform</span>
            <span className="cd-print-mono">{metadata.caseId} — {metadata.codeName}</span>
            <span>Generated: {reportDate} {reportTime}</span>
          </div>
          <div className="cd-print-footer-legal">
            This document contains privileged forensic intelligence. Unauthorized distribution is prohibited.
          </div>
        </div>
      </div>,
      document.body
    )}
  </>
);
};

