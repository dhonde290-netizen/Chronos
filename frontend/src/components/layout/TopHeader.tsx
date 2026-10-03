import React, { useState, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Terminal, Shield, Search, ChevronDown, FolderLock, Check, LogOut, User, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TopHeader: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { cases, activeCaseId, metadata, switchCase, copilotOpen, setCopilotOpen, isMerkleVerified, sendCopilotQuery } = useCase();
  const { user, logout } = useAuth();
  const [timeStr, setTimeStr] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [isCaseMenuOpen, setIsCaseMenuOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setCopilotOpen(true);
    sendCopilotQuery(query.trim());
    setQuery('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-[#0b0c0e]/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-6 select-none z-30 sticky top-0 shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
      {/* Brand & Interactive Case Switcher */}
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 hover:opacity-85 transition-opacity group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00daf3]/20 to-transparent border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3] shadow-[0_0_20px_rgba(0,218,243,0.15)] group-hover:shadow-[0_0_25px_rgba(0,218,243,0.25)] transition-all">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg text-[#f0f2f5] tracking-tight hidden sm:inline">
            CHRONOS
          </span>
        </button>

        <div className="h-6 w-px bg-white/10 hidden md:block"></div>

        {/* Case Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsCaseMenuOpen(!isCaseMenuOpen)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#121418]/60 hover:bg-[#1a1d24] border border-white/5 text-xs text-[#e2e4e9] transition-all group"
          >
            <span className="font-mono text-[#00daf3] font-bold tracking-wide">{metadata.caseId}</span>
            <span className="hidden md:inline text-[#949ca8] max-w-[160px] truncate group-hover:text-[#e2e4e9] transition-colors">{metadata.codeName}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#626a78] transition-transform ${isCaseMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isCaseMenuOpen && (
            <div className="absolute left-0 mt-2 w-72 bg-[#0e1015]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-1.5 space-y-1 z-50">
              <div className="px-3 py-2 text-[10px] font-mono text-[#626a78] uppercase tracking-wider flex items-center justify-between border-b border-white/5 mb-1">
                <span>Active Dockets</span>
                <button 
                  onClick={() => {
                    setIsCaseMenuOpen(false);
                    navigate('/cases');
                  }}
                  className="text-[#00daf3] hover:text-[#00daf3]/80 flex items-center space-x-1 transition-colors"
                >
                  <FolderLock className="w-3 h-3" />
                  <span>Case Log</span>
                </button>
              </div>

              {cases.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    switchCase(c.id);
                    setIsCaseMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs text-left transition-all ${
                    c.id === activeCaseId
                      ? 'bg-gradient-to-r from-[#00daf3]/15 to-transparent text-[#00daf3] font-semibold border-l-2 border-[#00daf3]'
                      : 'text-[#949ca8] hover:bg-[#181b22] hover:text-[#f0f2f5] border-l-2 border-transparent'
                  }`}
                >
                  <div>
                    <div className="font-mono text-[11px] tracking-wide">{c.caseId}</div>
                    <div className="text-[10px] text-[#626a78] truncate max-w-[200px] mt-0.5">{c.codeName}</div>
                  </div>
                  {c.id === activeCaseId && <Check className="w-4 h-4 text-[#00daf3]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clean Global Search Bar */}
      <form onSubmit={handleSearch} className="hidden md:flex items-center relative max-w-md w-full mx-6 group">
        <Search className="w-4 h-4 text-[#626a78] absolute left-3 pointer-events-none group-focus-within:text-[#00daf3] transition-colors" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${metadata.caseId} evidence, suspects, or queries...`}
          className="w-full bg-[#121418]/60 border border-white/5 focus:border-[#00daf3]/50 focus:bg-[#121418]/80 rounded-lg pl-9 pr-3 py-2 text-xs text-[#e2e4e9] placeholder-[#626a78] outline-none transition-all"
        />
      </form>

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
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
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
