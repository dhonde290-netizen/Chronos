import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  FolderLock, 
  Plus, 
  Trash2, 
  ArrowRight, 
  MapPin, 
  User, 
  X,
  Radio,
  ShieldCheck,
  AlertTriangle,
  Snowflake,
  Activity,
  Briefcase
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CaseLogScreen: React.FC = () => {
  const { cases, activeCaseId, enterCase, isCaseSelected, createCase, deleteCase } = useCase();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [newCaseId, setNewCaseId] = useState<string>('');
  const [newCodeName, setNewCodeName] = useState<string>('');
  const [newLocation, setNewLocation] = useState<string>('');
  const [newLead, setNewLead] = useState<string>('');
  const [newDescription, setNewDescription] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [createdDocketNotice, setCreatedDocketNotice] = useState<{
    caseId: string;
    codeName: string;
    lead: string;
  } | null>(null);
  const navigate = useNavigate();

  const filteredCases = filterStatus === 'ALL'
    ? cases
    : cases.filter(c => c.status === filterStatus);

  const hasDraftInput = Boolean(
    newCaseId.trim() ||
    newCodeName.trim() ||
    newLocation.trim() ||
    newLead.trim() ||
    newDescription.trim()
  );

  const resetDraftForm = () => {
    setNewCaseId('');
    setNewCodeName('');
    setNewLocation('');
    setNewLead('');
    setNewDescription('');
    setFormError(null);
  };

  const handleCloseModal = () => {
    setFormError(null);
    setIsCreateModalOpen(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedCaseId = newCaseId.trim().toUpperCase();
    const normalizedCodeName = newCodeName.trim().toUpperCase();
    const trimmedLocation = newLocation.trim();
    const trimmedLead = newLead.trim();
    const trimmedDescription = newDescription.trim();

    if (!normalizedCaseId || !normalizedCodeName || !trimmedLocation || !trimmedLead) {
      setFormError('Case Identifier, Operation Code Name, Incident Location, and Lead Investigator are all required.');
      return;
    }

    if (!/^[A-Z0-9][A-Z0-9-_]{2,23}$/.test(normalizedCaseId)) {
      setFormError('Case Identifier must be 3–24 characters using letters, numbers, hyphens, or underscores (e.g., CASE-9104).');
      return;
    }

    const duplicateCaseId = cases.some(c => c.caseId.trim().toUpperCase() === normalizedCaseId);
    if (duplicateCaseId) {
      setFormError(`A docket with Case Identifier "${normalizedCaseId}" already exists in the registry.`);
      return;
    }

    const duplicateCodeName = cases.some(c => c.codeName.trim().toUpperCase() === normalizedCodeName);
    if (duplicateCodeName) {
      setFormError(`An operation with Code Name "${normalizedCodeName}" already exists in the registry.`);
      return;
    }

    createCase({
      caseId: normalizedCaseId,
      codeName: normalizedCodeName,
      location: trimmedLocation,
      lead: trimmedLead,
      description: trimmedDescription
    });

    setFilterStatus('ALL');
    setCreatedDocketNotice({
      caseId: normalizedCaseId,
      codeName: normalizedCodeName,
      lead: trimmedLead
    });
    resetDraftForm();
    setIsCreateModalOpen(false);
  };

  const handleDelete = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      deleteCase(id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE_RECONSTRUCTION':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/30 font-mono text-[9px] font-bold tracking-wider">
            <Radio className="w-3 h-3 animate-pulse" />
            <span>ACTIVE RECONSTRUCTION</span>
          </span>
        );
      case 'COURT_ADMISSIBLE':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/30 font-mono text-[9px] font-bold tracking-wider">
            <ShieldCheck className="w-3 h-3" />
            <span>COURT ADMISSIBLE</span>
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/30 font-mono text-[9px] font-bold tracking-wider">
            <AlertTriangle className="w-3 h-3" />
            <span>UNDER REVIEW</span>
          </span>
        );
      case 'COLD_CASE':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#626a78]/10 text-[#949ca8] border border-[#626a78]/30 font-mono text-[9px] font-bold tracking-wider">
            <Snowflake className="w-3 h-3" />
            <span>COLD CASE</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto w-full">
      
      {/* Header Section */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-mono text-[#00daf3] tracking-widest uppercase mb-2">
            <Briefcase className="w-3.5 h-3.5" />
            <span>FORENSIC REGISTRY & CASE ARCHIVES</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-[#f0f2f5] tracking-tight mb-2">
            Investigation Vaults
          </h1>
          <p className="text-sm text-[#949ca8] max-w-2xl font-light">
            Manage concurrent forensic cases, switch active investigations, or create new intake dockets. All records cryptographically hashed upon creation.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setFormError(null);
              setIsCreateModalOpen(true);
            }}
            className="group relative px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] font-bold text-xs flex items-center space-x-2 transition-all shadow-[0_0_20px_rgba(0,218,243,0.25)] hover:shadow-[0_0_30px_rgba(0,218,243,0.4)] hover:-translate-y-0.5 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <Plus className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Initiate Docket</span>
          </button>
        </div>
      </div>

      {/* Created Docket Confirmation Banner */}
      {createdDocketNotice && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#00daf3]/10 border border-[#00daf3]/30">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 rounded-lg bg-[#00daf3]/20 text-[#00daf3] shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold text-[#00daf3]">
                  {createdDocketNotice.caseId} // {createdDocketNotice.codeName}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#00daf3]/15 text-[#00daf3]">
                  Active Workspace Initialized
                </span>
              </div>
              <p className="text-xs text-[var(--theme-text-secondary)] mt-0.5">
                Local investigation docket assigned to <span className="font-semibold text-[var(--theme-text-primary)]">{createdDocketNotice.lead}</span> with Genesis Merkle block anchored. Ready for field evidence intake.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-3.5 py-2 rounded-lg bg-[#00daf3] text-[#05282e] font-bold text-xs flex items-center space-x-1.5 hover:bg-[#00b5cc] transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCreatedDocketNotice(null)}
              className="p-2 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)] transition-colors"
              title="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter Tabs & Stats Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <FolderLock className="w-4 h-4 text-[#00daf3]" />
          <span className="text-[11px] font-mono tracking-widest uppercase text-[#949ca8]">
            Registered Operations: <strong className="text-[#f0f2f5]">{cases.length} Total</strong>
          </span>
        </div>

        {/* Premium Segmented Control */}
        <div className="case-filter-track flex items-center p-1 bg-[#0b0c0e] rounded-lg border border-[#232732] shadow-inner text-[10px] font-mono tracking-wider font-bold overflow-x-auto hide-scrollbar">
          {['ALL', 'ACTIVE_RECONSTRUCTION', 'UNDER_REVIEW', 'COLD_CASE'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-1.5 rounded-md transition-all duration-200 shrink-0 ${
                filterStatus === status
                  ? 'case-filter-btn-active bg-[#1a1d24] text-[#00daf3] shadow-md border border-white/5'
                  : 'case-filter-btn-idle text-[#626a78] hover:text-[#949ca8] hover:bg-[#121418]'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Case Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {filteredCases.map((c) => {
          const isActive = c.id === activeCaseId;

          return (
            <div
              key={c.id}
              onClick={() => {
                enterCase(c.id);
                navigate('/');
              }}
              className={`group relative rounded-2xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-5 border backdrop-blur-xl ${
                isActive && isCaseSelected
                  ? 'case-card-active bg-gradient-to-br from-[#121418] to-[#0b0c0e] border-[#00daf3]/50 shadow-[0_8px_32px_rgba(0,218,243,0.15)] scale-[1.02]'
                  : 'case-card-idle bg-[#121418]/60 border-white/10 hover:border-[#00daf3]/30 hover:bg-[#121418]/80 hover:shadow-xl hover:-translate-y-1'
              }`}
            >
              {/* Active Indicator Strip */}
              {isActive && isCaseSelected && (
                <div className="absolute left-0 top-6 bottom-6 w-1 bg-[#00daf3] shadow-[0_0_12px_#00daf3] rounded-r-md" />
              )}

              {/* Top Row: Case ID + Status + Delete */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className={`text-xs font-mono font-bold tracking-widest ${isActive && isCaseSelected ? 'text-[#00daf3]' : 'text-[#f0f2f5]'}`}>
                      {c.caseId}
                    </span>
                    {isActive && isCaseSelected && (
                      <span className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#00daf3]/20 text-[#00daf3] text-[9px] font-mono font-bold uppercase tracking-wider">
                        <Activity className="w-2.5 h-2.5 animate-pulse" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {getStatusBadge(c.status)}
                    {cases.length > 1 && !(isActive && isCaseSelected) && (
                      <button
                        onClick={(e) => handleDelete(e, c.id, c.codeName)}
                        className="p-1.5 text-[#626a78] hover:text-[#ef4444] rounded-md hover:bg-[#ef4444]/10 transition-colors border border-transparent hover:border-[#ef4444]/20 opacity-0 group-hover:opacity-100"
                        title="Delete Case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className={`text-lg font-bold transition-colors leading-snug tracking-tight mb-2 ${isActive && isCaseSelected ? 'text-[#00daf3]' : 'text-[#f0f2f5] group-hover:text-[#00daf3]'}`}>
                  {c.codeName}
                </h3>

                <p className="text-xs text-[#949ca8] line-clamp-2 leading-relaxed">
                  {c.description}
                </p>
              </div>

              {/* Middle Metrics */}
              <div className={`grid grid-cols-3 gap-3 py-4 border-y text-center text-xs font-mono transition-colors ${isActive && isCaseSelected ? 'border-[#00daf3]/20' : 'border-white/5'}`}>
                <div className="case-metric-tile bg-[#0b0c0e]/60 p-2.5 rounded-xl border border-white/5 flex flex-col space-y-1">
                  <span className="text-[9px] text-[#626a78] tracking-widest uppercase block">Evidence</span>
                  <span className="text-sm font-bold text-[#f0f2f5]">{c.evidence.length}</span>
                </div>
                <div className="case-metric-tile bg-[#0b0c0e]/60 p-2.5 rounded-xl border border-white/5 flex flex-col space-y-1">
                  <span className="text-[9px] text-[#626a78] tracking-widest uppercase block">Suspects</span>
                  <span className="text-sm font-bold text-[#ef4444]">{c.suspects.length}</span>
                </div>
                <div className="case-metric-tile bg-[#0b0c0e]/60 p-2.5 rounded-xl border border-white/5 flex flex-col space-y-1">
                  <span className="text-[9px] text-[#626a78] tracking-widest uppercase block">Admissible</span>
                  <span className="text-sm font-bold text-[#00daf3]">{c.courtReadinessScore}%</span>
                </div>
              </div>

              {/* Bottom Metadata & Dive In Button */}
              <div className="space-y-4 pt-1">
                <div className="space-y-2 text-[11px] text-[#949ca8]">
                  <div className="flex items-center space-x-2 truncate min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#00daf3]/70 shrink-0" />
                    <span className="truncate">{c.incidentLocation}</span>
                  </div>
                  <div className="flex items-center space-x-2 truncate min-w-0">
                    <User className="w-3.5 h-3.5 text-[#00daf3]/70 shrink-0" />
                    <span className="truncate">{c.leadInvestigator}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    enterCase(c.id);
                    navigate('/');
                  }}
                  className={`w-full py-2.5 rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                    isActive && isCaseSelected
                      ? 'bg-[#00daf3] text-[#05282e] shadow-[0_0_15px_rgba(0,218,243,0.3)]'
                      : 'case-action-btn-idle bg-[#1a1d24] text-[#949ca8] group-hover:text-[#00daf3] border border-white/10 group-hover:border-[#00daf3]/30 group-hover:bg-[#00daf3]/10'
                  }`}
                >
                  <span>{isActive && isCaseSelected ? 'Continue Investigation' : 'Open Case Folder'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create New Case Modal */}
      {isCreateModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
          className="fixed inset-0 z-50 bg-[#0b0c0e]/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div className="case-modal-dialog bg-[#121418] border border-[var(--theme-border-subtle)] rounded-2xl p-6 sm:p-8 max-w-xl w-full space-y-5 shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between border-b border-[var(--theme-border-subtle)] pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#00daf3]/10 rounded-lg border border-[#00daf3]/20 text-[#00daf3]">
                  <FolderLock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--theme-text-primary)] tracking-tight">Initiate New Forensic Docket</h3>
                  <div className="text-[10px] font-mono text-[#00daf3] uppercase tracking-widest mt-0.5">
                    Local Investigation Workspace // Genesis Block Intake
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="case-modal-close-btn p-1.5 text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[#1a1d24] rounded-lg transition-colors border border-transparent hover:border-[var(--theme-border-subtle)]"
                title="Close modal (draft preserved)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start space-x-2.5 p-3 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/30 text-xs text-[#ef4444]"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} noValidate className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-[var(--theme-text-muted)] font-mono uppercase tracking-wider block">
                    Case Identifier <span className="text-[#00daf3]">*</span>
                  </label>
                  <input
                    type="text"
                    value={newCaseId}
                    onChange={(e) => {
                      setNewCaseId(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. CASE-9104"
                    className="case-modal-input w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] focus:ring-1 focus:ring-[#00daf3]/30 rounded-xl px-4 py-2.5 text-xs text-[#e2e4e9] outline-none transition-all placeholder:text-[#3b4252] font-mono uppercase"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-[var(--theme-text-muted)] font-mono uppercase tracking-wider block">
                    Operation Code Name <span className="text-[#00daf3]">*</span>
                  </label>
                  <input
                    type="text"
                    value={newCodeName}
                    onChange={(e) => {
                      setNewCodeName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. OP MIDNIGHT"
                    className="case-modal-input w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] focus:ring-1 focus:ring-[#00daf3]/30 rounded-xl px-4 py-2.5 text-xs text-[#e2e4e9] outline-none transition-all placeholder:text-[#3b4252] uppercase"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] text-[var(--theme-text-muted)] font-mono uppercase tracking-wider block">
                  Incident Location <span className="text-[#00daf3]">*</span>
                </label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => {
                    setNewLocation(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Bandra Kurla Complex (BKC), Mumbai"
                  className="case-modal-input w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] focus:ring-1 focus:ring-[#00daf3]/30 rounded-xl px-4 py-2.5 text-xs text-[#e2e4e9] outline-none transition-all placeholder:text-[#3b4252]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] text-[var(--theme-text-muted)] font-mono uppercase tracking-wider block">
                  Lead Investigator <span className="text-[#00daf3]">*</span>
                </label>
                <input
                  type="text"
                  value={newLead}
                  onChange={(e) => {
                    setNewLead(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. ACP Vikram Rathore, Crime Branch"
                  className="case-modal-input w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] focus:ring-1 focus:ring-[#00daf3]/30 rounded-xl px-4 py-2.5 text-xs text-[#e2e4e9] outline-none transition-all placeholder:text-[#3b4252]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-[var(--theme-text-muted)] font-mono uppercase tracking-wider block">
                    Incident Brief & Preliminary Intelligence
                  </label>
                  <span className="text-[10px] font-mono text-[var(--theme-text-dim)] uppercase">Optional</span>
                </div>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={3}
                  placeholder="Summary of incident, initial dispatch context, or scope of investigation..."
                  className="case-modal-input w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] focus:ring-1 focus:ring-[#00daf3]/30 rounded-xl px-4 py-3 text-xs text-[#e2e4e9] outline-none transition-all placeholder:text-[#3b4252] resize-none"
                />
              </div>

              <div className="pt-4 mt-2 border-t border-[var(--theme-border-subtle)] flex items-center justify-between gap-3">
                <div>
                  {hasDraftInput && (
                    <button
                      type="button"
                      onClick={resetDraftForm}
                      className="text-[11px] font-mono text-[var(--theme-text-muted)] hover:text-[#ef4444] transition-colors"
                    >
                      Reset Form
                    </button>
                  )}
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="case-modal-cancel-btn px-4 py-2.5 rounded-xl bg-[#1a1d24] text-[#949ca8] hover:text-[#f0f2f5] hover:bg-[#20242e] border border-transparent hover:border-white/10 text-xs font-semibold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00daf3] to-[#00b5cc] hover:from-[#00b5cc] hover:to-[#00daf3] text-[#05282e] text-xs font-bold shadow-[0_0_15px_rgba(0,218,243,0.3)] transition-all"
                  >
                    Initialize Local Docket
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
