import React, { useState, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { Terminal, Shield, Search, ChevronDown, FolderLock, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TopHeader: React.FC = () => {
  const { cases, activeCaseId, metadata, switchCase, copilotOpen, setCopilotOpen, isMerkleVerified, sendCopilotQuery } = useCase();
  const [timeStr, setTimeStr] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [isCaseMenuOpen, setIsCaseMenuOpen] = useState<boolean>(false);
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

  return (
    <header className="h-14 bg-[#0e1015]/65 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-5 select-none z-30 sticky top-0 shadow-lg">
      {/* Brand & Interactive Case Switcher */}
      <div className="flex items-center space-x-3">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 hover:opacity-85 transition-opacity"
        >
          <div className="w-8 h-8 rounded-lg bg-[#00daf3]/10 border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3]">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm text-[#f0f2f5] tracking-tight hidden sm:inline">
            CHRONOS
          </span>
        </button>

        {/* Case Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsCaseMenuOpen(!isCaseMenuOpen)}
            className="flex items-center space-x-2 px-2.5 py-1 rounded-lg bg-[#14171f]/80 hover:bg-[#181b22] border border-white/10 text-xs text-[#e2e4e9] transition-all"
          >
            <span className="font-mono text-[#00daf3] font-bold">{metadata.caseId}</span>
            <span className="hidden md:inline text-[#949ca8] max-w-[140px] truncate">{metadata.codeName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#626a78]" />
          </button>

          {isCaseMenuOpen && (
            <div className="absolute left-0 mt-1.5 w-72 bg-[#121418] border border-white/10 rounded-xl shadow-2xl p-1.5 space-y-1 z-50">
              <div className="px-2.5 py-1.5 text-[10px] font-mono text-[#626a78] uppercase tracking-wider flex items-center justify-between">
                <span>Active Dockets</span>
                <button 
                  onClick={() => {
                    setIsCaseMenuOpen(false);
                    navigate('/cases');
                  }}
                  className="text-[#00daf3] hover:underline flex items-center space-x-1"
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
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-left transition-all ${
                    c.id === activeCaseId
                      ? 'bg-[#00daf3]/10 text-[#00daf3] font-semibold border border-[#00daf3]/20'
                      : 'text-[#949ca8] hover:bg-[#181b22] hover:text-[#f0f2f5]'
                  }`}
                >
                  <div>
                    <div className="font-mono text-[11px]">{c.caseId}</div>
                    <div className="text-[10px] text-[#626a78] truncate max-w-[200px]">{c.codeName}</div>
                  </div>
                  {c.id === activeCaseId && <Check className="w-3.5 h-3.5 text-[#00daf3]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clean Global Search Bar */}
      <form onSubmit={handleSearch} className="hidden md:flex items-center relative max-w-sm w-full mx-6">
        <Search className="w-3.5 h-3.5 text-[#626a78] absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${metadata.caseId} evidence, suspects, or queries...`}
          className="w-full bg-[#14171f]/80 border border-white/10 focus:border-[#00daf3] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#e2e4e9] placeholder-[#626a78] outline-none transition-all"
        />
      </form>

      {/* Right Telemetry & Copilot */}
      <div className="flex items-center space-x-3">
        {/* Merkle Status */}
        <div className="hidden sm:flex items-center space-x-2 text-xs font-mono text-[#949ca8] px-2.5 py-1 rounded-md bg-[#14171f]/80 border border-white/10">
          <span className={`w-1.5 h-1.5 rounded-full ${isMerkleVerified ? 'bg-[#10b981]' : 'bg-[#ef4444]'}`} />
          <span>LEDGER VERIFIED</span>
          <span className="text-[#626a78]">•</span>
          <span className="text-[#f0f2f5]">{timeStr}</span>
        </div>

        {/* AI Copilot Button */}
        <button
          onClick={() => setCopilotOpen(!copilotOpen)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            copilotOpen
              ? 'bg-[#00daf3] text-[#05282e] font-semibold'
              : 'bg-[#14171f]/80 text-[#00daf3] border border-[#00daf3]/30 hover:bg-[#00daf3]/10'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>AI Copilot</span>
        </button>
      </div>
    </header>
  );
};
