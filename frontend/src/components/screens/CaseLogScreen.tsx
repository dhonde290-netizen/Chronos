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
  Radio
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CaseLogScreen: React.FC = () => {
  const { cases, activeCaseId, switchCase, createCase, deleteCase } = useCase();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [newCaseId, setNewCaseId] = useState<string>('');
  const [newCodeName, setNewCodeName] = useState<string>('');
  const [newLocation, setNewLocation] = useState<string>('Manhattan Financial District');
  const [newLead, setNewLead] = useState<string>('Det. Insp. Sarah Jenkins');
  const [newDescription, setNewDescription] = useState<string>('');
  const navigate = useNavigate();

  const filteredCases = filterStatus === 'ALL'
    ? cases
    : cases.filter(c => c.status === filterStatus);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseId.trim() || !newCodeName.trim()) return;

    createCase({
      caseId: newCaseId,
      codeName: newCodeName,
      location: newLocation,
      lead: newLead,
      description: newDescription
    });

    setIsCreateModalOpen(false);
    setNewCaseId('');
    setNewCodeName('');
    setNewDescription('');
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
        return <span className="px-2 py-0.5 rounded-md bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/30 font-mono text-[10px] font-semibold">ACTIVE RECONSTRUCTION</span>;
      case 'COURT_ADMISSIBLE':
        return <span className="px-2 py-0.5 rounded-md bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/30 font-mono text-[10px] font-semibold">COURT ADMISSIBLE</span>;
      case 'UNDER_REVIEW':
        return <span className="px-2 py-0.5 rounded-md bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/30 font-mono text-[10px] font-semibold">UNDER REVIEW</span>;
      case 'COLD_CASE':
        return <span className="px-2 py-0.5 rounded-md bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/30 font-mono text-[10px] font-semibold">COLD CASE</span>;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">FORENSIC REGISTRY & CASE ARCHIVES</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Case Log & Investigation Vaults
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            Manage multiple concurrent forensic cases, switch active investigations, or create new intake dockets
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs flex items-center space-x-1.5 transition-all shadow-[0_0_15px_rgba(0,218,243,0.25)]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open New Case</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Stats Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center space-x-2">
          <FolderLock className="w-4 h-4 text-[#00daf3]" />
          <span className="text-xs font-mono text-[#949ca8]">
            REGISTERED CASES: <strong className="text-[#f0f2f5]">{cases.length} Total</strong>
          </span>
        </div>

        <div className="flex items-center space-x-1 bg-[#121418]/60 backdrop-blur-md p-1 rounded-lg border border-white/10 text-xs">
          {['ALL', 'ACTIVE_RECONSTRUCTION', 'UNDER_REVIEW', 'COLD_CASE'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1 rounded-md transition-all ${
                filterStatus === status
                  ? 'bg-[#00daf3] text-[#05282e] font-semibold'
                  : 'text-[#949ca8] hover:text-[#f0f2f5]'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Case Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCases.map((c) => {
          const isActive = c.id === activeCaseId;

          return (
            <div
              key={c.id}
              onClick={() => {
                switchCase(c.id);
                navigate('/');
              }}
              className={`group relative rounded-2xl p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-5 border backdrop-blur-md shadow-xl ${
                isActive
                  ? 'bg-[#14171f]/80 border-[#00daf3] ring-1 ring-[#00daf3] shadow-[0_0_25px_rgba(0,218,243,0.2)]'
                  : 'bg-[#121418]/60 border-white/10 hover:border-[#00daf3]/40 hover:bg-[#181b22]/70'
              }`}
            >
              {/* Top Row: Case ID + Status + Delete */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-[#00daf3] tracking-wider">
                      {c.caseId}
                    </span>
                    {isActive && (
                      <span className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-[#00daf3]/20 text-[#00daf3] text-[9px] font-mono font-bold">
                        <Radio className="w-2.5 h-2.5 animate-pulse" />
                        <span>ACTIVE</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {getStatusBadge(c.status)}
                    {cases.length > 1 && (
                      <button
                        onClick={(e) => handleDelete(e, c.id, c.codeName)}
                        className="p-1 text-[#626a78] hover:text-[#ef4444] rounded-md hover:bg-white/5 transition-colors"
                        title="Delete Case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold text-[#f0f2f5] group-hover:text-[#00daf3] transition-colors leading-snug">
                  {c.codeName}
                </h3>

                <p className="text-xs text-[#949ca8] line-clamp-2 mt-2 leading-relaxed">
                  {c.description}
                </p>
              </div>

              {/* Middle Metrics */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/5 text-center text-xs font-mono">
                <div className="bg-[#0b0c0e]/50 p-2 rounded-lg border border-white/5">
                  <span className="text-[9px] text-[#626a78] block">EVIDENCE</span>
                  <span className="text-xs font-bold text-[#f0f2f5]">{c.evidence.length}</span>
                </div>
                <div className="bg-[#0b0c0e]/50 p-2 rounded-lg border border-white/5">
                  <span className="text-[9px] text-[#626a78] block">SUSPECTS</span>
                  <span className="text-xs font-bold text-[#ef4444]">{c.suspects.length}</span>
                </div>
                <div className="bg-[#0b0c0e]/50 p-2 rounded-lg border border-white/5">
                  <span className="text-[9px] text-[#626a78] block">ADMISSIBLE</span>
                  <span className="text-xs font-bold text-[#00daf3]">{c.courtReadinessScore}%</span>
                </div>
              </div>

              {/* Bottom Metadata & Dive In Button */}
              <div className="space-y-3 pt-1">
                <div className="space-y-1 text-[11px] text-[#949ca8]">
                  <div className="flex items-center space-x-1.5 truncate">
                    <MapPin className="w-3 h-3 text-[#626a78] shrink-0" />
                    <span className="truncate">{c.incidentLocation}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 truncate">
                    <User className="w-3 h-3 text-[#626a78] shrink-0" />
                    <span className="truncate">{c.leadInvestigator}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    switchCase(c.id);
                    navigate('/');
                  }}
                  className={`w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                    isActive
                      ? 'bg-[#00daf3] text-[#05282e]'
                      : 'bg-[#181b22] text-[#949ca8] group-hover:text-[#f0f2f5] group-hover:bg-[#20242e] border border-white/5'
                  }`}
                >
                  <span>{isActive ? 'Continue Investigation' : 'Open & Dive In'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create New Case Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#121418] border border-white/10 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <FolderLock className="w-4 h-4 text-[#00daf3]" />
                <h3 className="font-bold text-sm text-[#f0f2f5]">Initiate New Forensic Case</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-[#949ca8] hover:text-[#f0f2f5] rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#f0f2f5] font-semibold">Case Identifier</label>
                  <input
                    type="text"
                    value={newCaseId}
                    onChange={(e) => setNewCaseId(e.target.value)}
                    placeholder="e.g. CASE-9104"
                    className="w-full bg-[#0b0c0e] border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#f0f2f5] font-semibold">Operation Code Name</label>
                  <input
                    type="text"
                    value={newCodeName}
                    onChange={(e) => setNewCodeName(e.target.value)}
                    placeholder="e.g. OPERATION MIDNIGHT ECLIPSE"
                    className="w-full bg-[#0b0c0e] border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#f0f2f5] font-semibold">Incident Location</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. 520 Madison Ave Suite 400"
                  className="w-full bg-[#0b0c0e] border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#f0f2f5] font-semibold">Lead Investigator</label>
                <input
                  type="text"
                  value={newLead}
                  onChange={(e) => setNewLead(e.target.value)}
                  placeholder="e.g. Det. Insp. Sarah Jenkins"
                  className="w-full bg-[#0b0c0e] border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#f0f2f5] font-semibold">Incident Brief & Preliminary Intelligence</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={3}
                  placeholder="Summary of breach, initial evidence recovered, suspect details..."
                  className="w-full bg-[#0b0c0e] border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg bg-[#181b22] text-[#949ca8] hover:text-[#f0f2f5] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] text-xs font-semibold shadow-md"
                >
                  Create & Open Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
