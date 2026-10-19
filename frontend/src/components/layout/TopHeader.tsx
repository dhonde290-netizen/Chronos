import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Terminal, Shield, ChevronDown, FolderLock, Check, LogOut, User, Sun, Moon, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CASE_GROUPS = [
  { key: 'ACTIVE', label: 'ACTIVE' },
  { key: 'UNDER_REVIEW', label: 'UNDER REVIEW' },
  { key: 'COLD_CASE', label: 'COLD CASE' },
  { key: 'OTHER', label: 'OTHER DOCKETS' },
];

const getCaseGroup = (status?: string): string => {
  if (!status) return 'OTHER';
  const s = status.toUpperCase();
  if (s.includes('ACTIVE') || s.includes('ADMISSIBLE')) return 'ACTIVE';
  if (s.includes('REVIEW')) return 'UNDER_REVIEW';
  if (s.includes('COLD')) return 'COLD_CASE';
  return 'OTHER';
};

export const TopHeader: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { cases, activeCaseId, metadata, switchCase, copilotOpen, setCopilotOpen, isMerkleVerified } = useCase();
  const { user, logout } = useAuth();
  const [timeStr, setTimeStr] = useState<string>('');
  const [isCaseMenuOpen, setIsCaseMenuOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const caseMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-focus search input when dropdown opens, clear search when it closes
  useEffect(() => {
    if (isCaseMenuOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setSearchQuery('');
    }
  }, [isCaseMenuOpen]);

  // Click outside to close dropdown (excludes theme toggle so dropdown stays open during theme changes)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-theme-toggle]')) {
        return;
      }
      if (caseMenuRef.current && !caseMenuRef.current.contains(event.target as Node)) {
        setIsCaseMenuOpen(false);
      }
    };
    if (isCaseMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCaseMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsCaseMenuOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  // Case-insensitive filtering against case ID, code name, location, lead investigator, status
  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return cases;
    return cases.filter((c) => {
      const matchCaseId = c.caseId?.toLowerCase().includes(q);
      const matchCodeName = c.codeName?.toLowerCase().includes(q);
      const matchLocation = c.incidentLocation ? c.incidentLocation.toLowerCase().includes(q) : false;
      const matchLead = c.leadInvestigator ? c.leadInvestigator.toLowerCase().includes(q) : false;
      const matchStatus = c.status ? c.status.toLowerCase().replace(/_/g, ' ').includes(q) : false;
      return matchCaseId || matchCodeName || matchLocation || matchLead || matchStatus;
    });
  }, [cases, searchQuery]);

  // Group filtered cases
  const groupedCases = useMemo(() => {
    const groups: { label: string; items: typeof cases }[] = [];
    CASE_GROUPS.forEach((g) => {
      const items = filteredCases.filter((c) => getCaseGroup(c.status) === g.key);
      if (items.length > 0) {
        groups.push({ label: g.label, items });
      }
    });
    return groups;
  }, [filteredCases]);

  return (
    <header className="h-16 bg-[#0b0c0e]/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-6 select-none z-30 sticky top-0 shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
      {/* Brand & Case Selector */}
      <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 hover:opacity-85 transition-opacity group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00daf3]/20 to-transparent border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3] shadow-[0_0_20px_rgba(0,218,243,0.15)] group-hover:shadow-[0_0_25px_rgba(0,218,243,0.25)] transition-all">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg text-[#f0f2f5] tracking-tight hidden sm:inline">
            CHRONOS
          </span>
        </button>

        <div className="h-6 w-px bg-white/10 hidden md:block shrink-0"></div>

        {/* Case Switcher Dropdown */}
        <div className="relative" ref={caseMenuRef}>
          <button
            type="button"
            onClick={() => setIsCaseMenuOpen(!isCaseMenuOpen)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs hover:transition-colors group shrink-0 case-selector-btn"
            title="Switch Active Investigation Docket"
          >
            <span className="font-mono text-[#00daf3] font-bold tracking-wide">{metadata.caseId}</span>
            <span className="hidden sm:inline max-w-[140px] md:max-w-[200px] lg:max-w-[260px] truncate hover:transition-colors font-medium case-selector-codename">
              {metadata.codeName}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#626a78] transition-transform duration-200 ${isCaseMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Searchable Case Dropdown Menu */}
          {isCaseMenuOpen && (
            <div className="absolute left-0 top-full mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] backdrop-blur-xl border rounded-xl p-2 z-50 case-dropdown-panel">
              {/* Search Bar inside Dropdown */}
              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-[#626a78] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none case-dropdown-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search cases..."
                  className="w-full border rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-1 hover:transition-colors case-dropdown-search font-sans"
                />
              </div>

              {/* Scrollable Grouped Case List */}
              <div className="max-h-64 sm:max-h-80 overflow-y-auto space-y-2.5 pr-1">
                {filteredCases.length === 0 ? (
                  <div className="py-6 px-4 text-center text-xs case-dropdown-empty">
                    No matching cases found.
                  </div>
                ) : (
                  groupedCases.map((group) => (
                    <div key={group.label} className="space-y-1">
                      <div className="px-2 pt-1 pb-0.5 text-[10px] font-mono uppercase tracking-wider font-semibold case-dropdown-group-header">
                        {group.label}
                      </div>
                      {group.items.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            switchCase(c.id);
                            setIsCaseMenuOpen(false);
                            setSearchQuery('');
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left hover:transition-colors border-l-2 ${
                            c.id === activeCaseId
                              ? 'active-case-item'
                              : 'inactive-case-item'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-[11px] font-bold tracking-wide case-item-id">{c.caseId}</span>
                              <span className="truncate font-medium case-item-name">
                                {c.codeName}
                              </span>
                            </div>
                            {(c.incidentLocation || c.leadInvestigator) && (
                              <div className="text-[10px] truncate mt-0.5 case-item-meta">
                                {[c.incidentLocation, c.leadInvestigator].filter(Boolean).join(' • ')}
                              </div>
                            )}
                          </div>
                          {c.id === activeCaseId && <Check className="w-4 h-4 shrink-0 case-item-check" />}
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>

              {/* Bottom Navigation */}
              <div className="pt-2 mt-2 border-t case-dropdown-footer">
                <button 
                  type="button"
                  onClick={() => {
                    setIsCaseMenuOpen(false);
                    setSearchQuery('');
                    navigate('/cases');
                  }}
                  className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover:transition-colors case-dropdown-footer-btn"
                >
                  <FolderLock className="w-3.5 h-3.5" />
                  <span>Open Case Archives</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Telemetry, Copilot, & User */}
      <div className="flex items-center space-x-4">
        {/* Merkle Status */}
        <div className="hidden lg:flex items-center space-x-2 text-xs font-mono text-[#949ca8] px-3 py-1.5 rounded-lg bg-[#121418]/60 border border-white/5">
          <span className={`w-1.5 h-1.5 rounded-full ${isMerkleVerified ? 'bg-[#10b981] shadow-[0_0_8px_#10b981]' : 'bg-[#ef4444] shadow-[0_0_8px_#ef4444]'}`} />
          <span className="tracking-wide">LEDGER VERIFIED</span>
          <span className="text-[#3b4252]">|</span>
          <span className="text-[#f0f2f5]">{timeStr}</span>
        </div>

        {/* Global Theme Toggle */}
        <button
          type="button"
          data-theme-toggle="true"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium hover:transition-colors ${
            theme === 'dark'
              ? 'bg-[#121418]/60 text-[#949ca8] hover:text-[#f0f2f5] border border-white/5 hover:border-white/10'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-sm'
          }`}
        >
          {theme === 'dark' ? (
            <>
              <Moon className="w-3.5 h-3.5 text-[#00daf3]" />
              <span className="hidden sm:inline">Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Light</span>
            </>
          )}
        </button>

        {/* AI Copilot Button */}
        <button
          onClick={() => setCopilotOpen(!copilotOpen)}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            copilotOpen
              ? 'bg-[#00daf3] text-[#05282e] shadow-[0_0_15px_rgba(0,218,243,0.3)]'
              : 'bg-[#121418]/60 text-[#00daf3] border border-[#00daf3]/30 hover:bg-[#00daf3]/10 hover:shadow-[0_0_15px_rgba(0,218,243,0.15)]'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Copilot</span>
        </button>

        {/* User Profile Dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1a1d24] border border-white/10 hover:border-[#00daf3]/50 transition-colors"
            >
              <User className="w-4 h-4 text-[#949ca8]" />
            </button>
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#0e1015]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-white/5 mb-1">
                  <div className="text-xs font-bold text-[#f0f2f5]">{user.officer_id}</div>
                  <div className="text-[10px] font-mono text-[#626a78] mt-0.5 uppercase tracking-wide flex justify-between">
                    <span>{user.role.replace('_', ' ')}</span>
                    <span className="text-[#00daf3]">#{user.badge_number}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-xs text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors flex items-center space-x-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Terminate Session</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
