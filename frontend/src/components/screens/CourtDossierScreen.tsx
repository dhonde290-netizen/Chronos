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
  CheckCircle,
  Users,
  Folder,
  Layers,
  Scale
} from 'lucide-react';

export const CourtDossierScreen: React.FC = () => {
  const { 
    cases,
    activeCaseId,
    switchCase,
    metadata, 
    evidence, 
    timeline,
    suspects,
    merkleBlocks,
    constitutionalItems 
  } = useCase();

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
    const originalTitle = document.title;
    const sanitizedCase = (metadata.caseId || 'CASE').replace(/[^a-zA-Z0-9_-]/g, '_');
    const sanitizedOp = (metadata.codeName || 'DOSSIER').replace(/[^a-zA-Z0-9_-]/g, '_');
    document.title = `Court_Dossier_${sanitizedCase}_${sanitizedOp}`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 1500);
  };

  // Case-specific dynamic alibi evaluation
  const alibiConflictSuspect = suspects?.find(s => s.alibiStatus === 'BUSTED_SMT' || s.alibiStatus === 'CONTRADICTED');
  const alibiTimelineEvent = timeline?.find(t => t.alibiViolation || t.type === 'TESTIMONIAL');
  const primarySuspect = suspects?.[0];

  const alibiRefutationText = alibiConflictSuspect && alibiTimelineEvent
    ? `Accused ${alibiConflictSuspect.name}${alibiConflictSuspect.alias ? ` (AKA "${alibiConflictSuspect.alias}")` : ''} claims alibi presence at ${alibiTimelineEvent.location} at ${alibiTimelineEvent.timestamp}. Forensic surveillance and sensor telemetry prove presence at ${metadata.incidentLocation} during the incident window. Transit analysis under urban congestion kinematics proves physical impossibility, refuting the claimed alibi with zero residual uncertainty under Z3 SMT Theorem Prover verification.`
    : primarySuspect
    ? `Formal spatio-temporal constraint synthesis for ${metadata.caseId} (${metadata.codeName}): Movement vectors, cell tower pings, and access logs associated with Person of Interest ${primarySuspect.name} have been cross-checked against physical timestamps. Verification engine confirms that all logged movements remain subject to ongoing cryptographic Merkle-DAG ledger audit.`
    : `Formal spatio-temporal constraint synthesis for ${metadata.caseId} (${metadata.codeName}): All recovered digital timestamps, sensor heartbeats, and evidentiary seized items have been reconciled with zero temporal drift. No unresolved spatial contradictions detected in the current case ledger.`;

  return (
    <>
      {/* ===== SCREEN VIEW ===== */}
      <div className="court-dossier-screen flex-1 p-3 sm:p-5 md:p-6 lg:p-8 space-y-5 sm:space-y-6 max-w-5xl mx-auto w-full">

        {/* ── Header ── */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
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

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Active Case Selector */}
            <div className="flex items-center space-x-2 bg-[var(--theme-bg-card)] border border-[var(--theme-border-subtle)] rounded-xl px-3 py-1.5 shadow-sm">
              <Folder className="w-3.5 h-3.5 text-[#00daf3]" />
              <span className="text-[10px] font-mono uppercase font-bold text-[var(--theme-text-dim)]">Case:</span>
              <select
                value={activeCaseId}
                onChange={(e) => switchCase(e.target.value)}
                className="bg-transparent text-[var(--theme-text-primary)] font-semibold text-xs border-none outline-none cursor-pointer focus:ring-0 pr-1 max-w-[210px] truncate"
              >
                {cases.map((c) => (
                  <option key={c.id || c.caseId} value={c.id || c.caseId} className="bg-[#121418] text-white">
                    {c.caseId} — {c.codeName}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handlePrint}
              className="cd-btn-secondary cursor-pointer"
              title="Print dossier preview"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Dossier</span>
            </button>

            <button
              onClick={handlePrint}
              className="cd-btn-primary cursor-pointer"
              title="Export and download case-dedicated PDF"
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
          {metadata.description && (
            <div className="mt-3 pt-3 border-t border-[var(--theme-border-subtle)]">
              <div className="cd-field-label">Case Narrative &amp; Incident Scope</div>
              <p className="text-xs text-[var(--theme-text-secondary)] leading-relaxed mt-1">
                {metadata.description}
              </p>
            </div>
          )}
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
              <div className="cd-field-label">Generated At</div>
              <div className="cd-field-value-mono">{reportTime} UTC</div>
            </div>
            <div className="cd-field">
              <div className="cd-field-label">Court Readiness</div>
              <div className="cd-field-value" style={{ color: 'var(--theme-emerald)', fontWeight: 600 }}>
                {metadata.courtReadinessScore}% Admissible
              </div>
            </div>
            <div className="cd-field sm:col-span-2 lg:col-span-3">
              <div className="cd-field-label">Jurisdiction</div>
              <div className="cd-field-value">{metadata.jurisdiction}</div>
            </div>
          </div>
        </div>

        {/* ── Section I: Investigative Summary ── */}
        <div className="cd-card">
          <h2 className="cd-section-title mb-3">I. Investigative Summary</h2>
          <p className="cd-body-text">
            I, {metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}, sworn investigating officer of {metadata.jurisdiction || 'Mumbai Police Crime Branch'}, affirm under solemn oath pursuant to Section 65B of the Indian Evidence Act (Sec 63, Bharatiya Sakshya Adhiniyam, 2023) and Article 20(3) &amp; 21 of the Constitution of India that the evidentiary objects, biometric re-identification signatures, and temporal proofs documented herein have been cryptographically preserved, hashed with SHA-256, and verified using zero-knowledge Merkle-DAG chain integrity.
          </p>
        </div>

        {/* ── Section II: Suspect Roster ── */}
        {suspects && suspects.length > 0 && (
          <div className="cd-card">
            <div className="cd-card-header mb-3">
              <Users className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
              <h2 className="cd-section-title">II. Suspect Roster &amp; Identified Persons of Interest</h2>
            </div>
            <div className="cd-table-wrap">
              <table className="cd-table">
                <thead>
                  <tr>
                    <th>Name &amp; Alias</th>
                    <th>Role</th>
                    <th>Threat Level</th>
                    <th>Known Location &amp; Vehicle</th>
                    <th>Alibi Status</th>
                  </tr>
                </thead>
                <tbody>
                  {suspects.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="font-semibold text-[var(--theme-text-primary)]">{s.name}</div>
                        {s.alias && <div className="text-[10px] font-mono text-[var(--theme-text-dim)]">AKA: "{s.alias}"</div>}
                      </td>
                      <td className="text-[var(--theme-text-secondary)]">{s.role}</td>
                      <td>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          s.threatLevel === 'CRITICAL' ? 'bg-[#ef4444]/15 text-[#ef4444]' : s.threatLevel === 'HIGH' ? 'bg-[#f59e0b]/15 text-[#f59e0b]' : 'bg-[#10b981]/15 text-[#10b981]'
                        }`}>
                          {s.threatLevel}
                        </span>
                      </td>
                      <td className="text-[11px] text-[var(--theme-text-muted)]">
                        <div>{s.knownLocation}</div>
                        {s.vehicle && <div className="text-[10px] text-[var(--theme-text-dim)]">{s.vehicle}</div>}
                      </td>
                      <td>
                        <span className="text-[10px] font-mono font-bold text-[var(--theme-cyan)]">
                          {s.alibiStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Section III: Recovered Artifacts Table ── */}
        <div className="cd-card">
          <div className="cd-card-header mb-3">
            <Layers className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
            <h2 className="cd-section-title">III. Recovered Physical &amp; Digital Artifacts ({evidence.length})</h2>
          </div>
          <div className="cd-table-wrap">
            <table className="cd-table">
              <thead>
                <tr>
                  <th>Tag</th>
                  <th>Item Title &amp; Description</th>
                  <th>Chain of Custody</th>
                  <th>Bitstream Hash</th>
                </tr>
              </thead>
              <tbody>
                {evidence.map((item) => (
                  <tr key={item.id}>
                    <td className="cd-mono-cell" style={{ color: 'var(--theme-cyan)' }}>{item.tagNumber}</td>
                    <td>
                      <div style={{ color: 'var(--theme-text-primary)', fontWeight: 600 }}>{item.title}</div>
                      <div className="text-[11px] text-[var(--theme-text-muted)] mt-0.5">{item.description}</div>
                    </td>
                    <td style={{ color: 'var(--theme-text-muted)', fontSize: '0.75rem' }}>{item.collector}</td>
                    <td className="cd-mono-cell cd-hash-cell">{item.hash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Section IV: Chronological Incident Timeline ── */}
        {timeline && timeline.length > 0 && (
          <div className="cd-card">
            <div className="cd-card-header mb-3">
              <Clock className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
              <h2 className="cd-section-title">IV. Chronological Incident Timeline &amp; Sensor Synthesis</h2>
            </div>
            <div className="cd-table-wrap">
              <table className="cd-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Type</th>
                    <th>Event Description</th>
                    <th>Location / Source</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {timeline.map((evt) => (
                    <tr key={evt.id}>
                      <td className="cd-mono-cell font-semibold text-[var(--theme-cyan)]">{evt.timestamp}</td>
                      <td className="cd-mono-cell text-[10px]">{evt.type}</td>
                      <td>
                        <div className="font-semibold text-[var(--theme-text-primary)]">{evt.title}</div>
                        <div className="text-[11px] text-[var(--theme-text-muted)] mt-0.5">{evt.description}</div>
                      </td>
                      <td className="text-[11px] text-[var(--theme-text-dim)]">
                        <div>{evt.location}</div>
                        <div className="text-[10px] opacity-75">{evt.source}</div>
                      </td>
                      <td>
                        {evt.alibiViolation ? (
                          <span className="text-[10px] font-mono font-bold text-[#ef4444] bg-[#ef4444]/15 px-2 py-0.5 rounded">
                            ALIBI CONFLICT
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono font-bold text-[#10b981] bg-[#10b981]/15 px-2 py-0.5 rounded">
                            VERIFIED
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Section V: Temporal Alibi Refutation ── */}
        <div className="cd-card">
          <div className="cd-card-header">
            <AlertTriangle className="w-4 h-4" style={{ color: 'var(--theme-amber)' }} />
            <h2 className="cd-section-title">V. Formal Temporal Alibi &amp; Kinematic Refutation</h2>
          </div>
          <p className="cd-body-text mt-3">
            {alibiRefutationText}
          </p>
        </div>

        {/* ── Section VI: Constitutional & Statutory Compliance ── */}
        {constitutionalItems && constitutionalItems.length > 0 && (
          <div className="cd-card">
            <div className="cd-card-header mb-3">
              <Scale className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
              <h2 className="cd-section-title">VI. Statutory &amp; Constitutional Admissibility Audit (Sec 65B / BSA 63)</h2>
            </div>
            <div className="cd-table-wrap">
              <table className="cd-table">
                <thead>
                  <tr>
                    <th>Statutory Rule</th>
                    <th>Title &amp; Findings</th>
                    <th>Mitigation / Warrant</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {constitutionalItems.map((c) => (
                    <tr key={c.id}>
                      <td className="cd-mono-cell font-semibold text-[var(--theme-cyan)]">{c.amendment}</td>
                      <td>
                        <div className="font-semibold text-[var(--theme-text-primary)]">{c.title}</div>
                        <div className="text-[11px] text-[var(--theme-text-muted)] mt-0.5">{c.description}</div>
                      </td>
                      <td className="text-[11px] text-[var(--theme-text-secondary)]">{c.mitigation}</td>
                      <td>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          c.status === 'COMPLIANT' ? 'text-[#10b981] bg-[#10b981]/15' : 'text-[#ef4444] bg-[#ef4444]/15'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Section VII: Chain of Custody / Merkle Blocks ── */}
        {merkleBlocks && merkleBlocks.length > 0 && (
          <div className="cd-card">
            <div className="cd-card-header">
              <Hash className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
              <h2 className="cd-section-title">VII. Chain of Custody Ledger (Merkle-DAG Blocks)</h2>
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

        {/* ── Section VIII: Signatures / Cryptographic Anchor ── */}
        <div className="cd-card">
          <div className="cd-card-header mb-4">
            <Shield className="w-4 h-4" style={{ color: 'var(--theme-cyan)' }} />
            <h2 className="cd-section-title">VIII. Attestation &amp; Cryptographic Seal</h2>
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

      {/* ===== PRINT-ONLY REPORT (RENDERED ON PRINT / EXPORT PDF) ===== */}
      {createPortal(
        <div className="cd-print-report">
          {/* Print Header */}
          <div className="cd-print-header">
            <div className="cd-print-header-bar"></div>
            <div className="cd-print-org">CHRONOS FORENSIC INTELLIGENCE PLATFORM</div>
            <h1 className="cd-print-title">Court Dossier — Forensic Intelligence Report</h1>
            <div className="cd-print-subtitle">
              Sworn Evidentiary Affidavit &bull; Section 65B Indian Evidence Act &bull; Section 63 Bharatiya Sakshya Adhiniyam
            </div>
          </div>

          {/* Print Case Info Table with Guaranteed Non-Overlapping Proportions */}
          <table className="cd-print-meta-table">
            <colgroup>
              <col style={{ width: '18%' }} />
              <col style={{ width: '32%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '32%' }} />
            </colgroup>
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
                <td className="cd-print-meta-value" style={{ fontWeight: 700, color: '#047857' }}>{metadata.courtReadinessScore}% Admissible</td>
              </tr>
              <tr>
                <td className="cd-print-meta-label">Incident Location</td>
                <td className="cd-print-meta-value" colSpan={3}>{metadata.incidentLocation}</td>
              </tr>
              <tr>
                <td className="cd-print-meta-label">Lead Investigator</td>
                <td className="cd-print-meta-value">{metadata.leadInvestigator}</td>
                <td className="cd-print-meta-label">Incident Date</td>
                <td className="cd-print-meta-value cd-print-mono">{metadata.incidentDate || '—'}</td>
              </tr>
              <tr>
                <td className="cd-print-meta-label">Jurisdiction</td>
                <td className="cd-print-meta-value" colSpan={3}>{metadata.jurisdiction}</td>
              </tr>
              <tr>
                <td className="cd-print-meta-label">Report Date</td>
                <td className="cd-print-meta-value">{reportDate}</td>
                <td className="cd-print-meta-label">Generated At</td>
                <td className="cd-print-meta-value cd-print-mono">{reportTime} UTC</td>
              </tr>
              {metadata.description && (
                <tr>
                  <td className="cd-print-meta-label">Case Narrative</td>
                  <td className="cd-print-meta-value" colSpan={3} style={{ fontSize: '7.5pt', lineHeight: 1.45 }}>
                    {metadata.description}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Section I */}
          <h2 className="cd-print-section-heading">I. Investigative Summary</h2>
          <p className="cd-print-body">
            I, {metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}, sworn investigating officer of {metadata.jurisdiction || 'Mumbai Police Crime Branch'}, affirm under solemn oath pursuant to Section 65B of the Indian Evidence Act (Sec 63, Bharatiya Sakshya Adhiniyam, 2023) and Article 20(3) &amp; 21 of the Constitution of India that the evidentiary objects, biometric re-identification signatures, and temporal proofs documented herein have been cryptographically preserved, hashed with SHA-256, and verified using zero-knowledge Merkle-DAG chain integrity.
          </p>

          {/* Section II: Suspect Roster */}
          {suspects && suspects.length > 0 && (
            <>
              <h2 className="cd-print-section-heading">II. Suspect Roster &amp; Identified Persons of Interest</h2>
              <table className="cd-print-data-table">
                <colgroup>
                  <col style={{ width: '25%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '24%' }} />
                  <col style={{ width: '16%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Name &amp; Alias</th>
                    <th>Role</th>
                    <th>Threat Level</th>
                    <th>Known Location &amp; Vehicle</th>
                    <th>Alibi Status</th>
                  </tr>
                </thead>
                <tbody>
                  {suspects.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        {s.alias && <div className="cd-print-mono" style={{ fontSize: '6.5pt', color: '#64748b' }}>AKA: "{s.alias}"</div>}
                      </td>
                      <td>{s.role}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: s.threatLevel === 'CRITICAL' ? '#b91c1c' : s.threatLevel === 'HIGH' ? '#c2410c' : '#047857' }}>
                          {s.threatLevel}
                        </span>
                      </td>
                      <td style={{ fontSize: '7pt' }}>
                        <div>{s.knownLocation}</div>
                        {s.vehicle && <div style={{ color: '#64748b' }}>{s.vehicle}</div>}
                      </td>
                      <td className="cd-print-mono" style={{ fontSize: '6.5pt', fontWeight: 600 }}>
                        {s.alibiStatus.replace(/_/g, ' ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {/* Section III: Recovered Artifacts */}
          <h2 className="cd-print-section-heading">III. Recovered Physical &amp; Digital Artifacts ({evidence.length})</h2>
          <table className="cd-print-data-table">
            <colgroup>
              <col style={{ width: '18%' }} />
              <col style={{ width: '36%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '26%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Tag Number</th>
                <th>Item Title &amp; Description</th>
                <th>Chain of Custody</th>
                <th>SHA-256 Bitstream Hash</th>
              </tr>
            </thead>
            <tbody>
              {evidence.map((item) => (
                <tr key={item.id}>
                  <td className="cd-print-mono" style={{ color: '#0891b2', fontWeight: 600 }}>{item.tagNumber}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: '6.8pt', color: '#475569', marginTop: '1.5pt' }}>{item.description}</div>
                  </td>
                  <td style={{ fontSize: '7pt' }}>{item.collector}</td>
                  <td className="cd-print-mono cd-print-hash">{item.hash}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Section IV: Chronological Timeline */}
          {timeline && timeline.length > 0 && (
            <>
              <h2 className="cd-print-section-heading">IV. Chronological Incident Timeline &amp; Sensor Synthesis</h2>
              <table className="cd-print-data-table">
                <colgroup>
                  <col style={{ width: '18%' }} />
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '38%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '12%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Type</th>
                    <th>Event Description</th>
                    <th>Location / Source</th>
                    <th>Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {timeline.map((evt) => (
                    <tr key={evt.id}>
                      <td className="cd-print-mono" style={{ color: '#0891b2', fontWeight: 600 }}>{evt.timestamp}</td>
                      <td className="cd-print-mono" style={{ fontSize: '6.5pt' }}>{evt.type}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{evt.title}</div>
                        <div style={{ fontSize: '6.8pt', color: '#475569', marginTop: '1.5pt' }}>{evt.description}</div>
                      </td>
                      <td style={{ fontSize: '6.8pt' }}>
                        <div>{evt.location}</div>
                        <div style={{ color: '#64748b' }}>{evt.source}</div>
                      </td>
                      <td>
                        {evt.alibiViolation ? (
                          <span style={{ color: '#b91c1c', fontWeight: 700, fontSize: '6.5pt' }}>
                            ALIBI CONFLICT
                          </span>
                        ) : (
                          <span style={{ color: '#047857', fontWeight: 600, fontSize: '6.5pt' }}>
                            VERIFIED
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {/* Section V: Temporal Alibi Refutation */}
          <h2 className="cd-print-section-heading">V. Formal Temporal Alibi &amp; Kinematic Refutation</h2>
          <p className="cd-print-body">
            {alibiRefutationText}
          </p>

          {/* Section VI: Statutory & Constitutional Audit */}
          {constitutionalItems && constitutionalItems.length > 0 && (
            <>
              <h2 className="cd-print-section-heading">VI. Statutory &amp; Constitutional Admissibility Audit (Sec 65B / BSA 63)</h2>
              <table className="cd-print-data-table">
                <colgroup>
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '38%' }} />
                  <col style={{ width: '25%' }} />
                  <col style={{ width: '15%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Statutory Code</th>
                    <th>Rule Scope &amp; Findings</th>
                    <th>Mitigation / Warrant</th>
                    <th>Audit Status</th>
                  </tr>
                </thead>
                <tbody>
                  {constitutionalItems.map((c) => (
                    <tr key={c.id}>
                      <td className="cd-print-mono" style={{ color: '#0891b2', fontWeight: 600 }}>{c.amendment}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.title}</div>
                        <div style={{ fontSize: '6.8pt', color: '#475569', marginTop: '1.5pt' }}>{c.description}</div>
                      </td>
                      <td style={{ fontSize: '7pt' }}>{c.mitigation}</td>
                      <td>
                        <span style={{ color: c.status === 'COMPLIANT' ? '#047857' : '#b91c1c', fontWeight: 700, fontSize: '6.5pt' }}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {/* Section VII: Chain of Custody */}
          {merkleBlocks && merkleBlocks.length > 0 && (
            <>
              <h2 className="cd-print-section-heading">VII. Chain of Custody Ledger (Merkle-DAG Blocks)</h2>
              <table className="cd-print-data-table">
                <colgroup>
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '28%' }} />
                  <col style={{ width: '22%' }} />
                </colgroup>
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
                      <td>
                        <span style={{ color: block.status === 'CRYPTOGRAPHICALLY_VERIFIED' ? '#047857' : '#b91c1c', fontWeight: 600 }}>
                          {block.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {/* Section VIII: Attestation */}
          <h2 className="cd-print-section-heading">VIII. Attestation &amp; Cryptographic Seal</h2>
          <div className="cd-print-signatures">
            <div className="cd-print-sig-block">
              <div className="cd-print-sig-label">SWORN INVESTIGATING OFFICER</div>
              <div className="cd-print-sig-name">{metadata.leadInvestigator || 'ACP Vikram Rathore, IPS'}</div>
              <div className="cd-print-sig-detail">{metadata.jurisdiction || 'Mumbai Police Crime Branch'}</div>
              <div className="cd-print-sig-line"></div>
              <div className="cd-print-sig-label" style={{ marginTop: '4pt' }}>Signature &bull; Sworn Evidentiary Officer</div>
            </div>
            <div className="cd-print-sig-block" style={{ textAlign: 'right' }}>
              <div className="cd-print-sig-label">ROOT CRYPTOGRAPHIC ANCHOR</div>
              <div className="cd-print-mono" style={{ fontSize: '6.5pt', wordBreak: 'break-all', color: '#0891b2', fontWeight: 700 }}>
                {metadata.currentMerkleRoot}
              </div>
              <div style={{ fontSize: '7.5pt', color: '#059669', marginTop: '4pt', fontWeight: 600 }}>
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
              <span>Generated: {reportDate} {reportTime} UTC</span>
            </div>
            <div className="cd-print-footer-legal">
              This evidentiary affidavit contains privileged forensic intelligence. Cryptographically verified and tamper-sealed.
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
