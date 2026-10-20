import React, { useState, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { BrainCircuit, Shield, LogOut, User, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TopHeader: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { isCaseSelected, copilotOpen, setCopilotOpen, isMerkleVerified } = useCase();
  const { user, logout } = useAuth();
  const [timeStr, setTimeStr] = useState<string>('');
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-[#0b0c0e]/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-6 select-none z-30 sticky top-0 shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
      {/* Brand */}
      <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
        <button 
          onClick={() => {
            if (isCaseSelected) {
              navigate('/');
            } else {
              navigate('/cases');
            }
          }}
          className="flex items-center space-x-2 hover:opacity-85 transition-opacity group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00daf3]/20 to-transparent border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3] shadow-[0_0_20px_rgba(0,218,243,0.15)] group-hover:shadow-[0_0_25px_rgba(0,218,243,0.25)] transition-all">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg text-[#f0f2f5] tracking-tight hidden sm:inline">
            CHRONOS
          </span>
        </button>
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
          className={`relative group flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
            copilotOpen
              ? 'bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] shadow-[0_0_18px_rgba(0,218,243,0.35)] font-bold'
              : 'bg-[#121418]/80 text-[#00daf3] border border-[#00daf3]/30 hover:bg-[#00daf3]/15 hover:border-[#00daf3]/60 hover:shadow-[0_0_15px_rgba(0,218,243,0.2)]'
          }`}
          title="Toggle Neuro-Symbolic Forensic Copilot"
        >
          <div className="relative flex items-center justify-center">
            <BrainCircuit className="w-4 h-4 transition-transform group-hover:scale-110" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00daf3] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00daf3]"></span>
            </span>
          </div>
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
