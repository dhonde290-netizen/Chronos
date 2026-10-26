import React, { useState, useRef, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { BrainCircuit, LogOut, User, Menu, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const TopHeader: React.FC = () => {
  const { isCaseSelected, copilotOpen, setCopilotOpen, mobileNavOpen, setMobileNavOpen } = useCase();
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const hasSidebar = isCaseSelected && location.pathname !== '/cases';

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isUserMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-[#021024] flex items-center justify-between px-3 sm:px-6 select-none z-50 sticky top-0 transition-all header-merged-with-sidebar">
      {/* Brand & Mobile Drawer Button */}
      <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
        {hasSidebar && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="lg:hidden p-1.5 sm:p-2 -ml-1 rounded-xl text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            title={mobileNavOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
            aria-label="Navigation Menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
          </button>
        )}

        <button 
          onClick={() => {
            if (isCaseSelected) {
              navigate('/');
            } else {
              navigate('/cases');
            }
          }}
          className="flex items-center space-x-2.5 sm:space-x-3 hover:opacity-90 transition-opacity group shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-black/60 border border-[#00daf3]/50 flex items-center justify-center shadow-[0_0_20px_rgba(0,218,243,0.3)] group-hover:shadow-[0_0_28px_rgba(0,218,243,0.5)] group-hover:border-[#00daf3]/80 transition-all">
            <img 
              src="/chronos-symbol.png" 
              alt="CHRONOS" 
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" 
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-extrabold text-sm sm:text-base text-white tracking-wider leading-none">
              CHRONOS
            </span>
            <span className="text-[8px] sm:text-[9px] font-mono text-[#38bdf8] font-bold tracking-widest uppercase leading-tight mt-0.5">
              Forensic OS
            </span>
          </div>
        </button>
      </div>

      {/* Right Telemetry, Copilot, & User */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* AI Copilot Button (Pill style) */}
        <button
          onClick={() => setCopilotOpen(!copilotOpen)}
          className={`group h-8 px-2.5 sm:px-4 rounded-full text-xs font-semibold flex items-center space-x-1.5 sm:space-x-2 transition-all duration-200 interactive-press ${
            copilotOpen
              ? 'bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] border border-transparent shadow-[0_0_18px_rgba(0,218,243,0.35)] font-bold'
              : 'bg-white/10 text-white hover:bg-white/15 border border-white/15 hover:border-white/30 shadow-sm'
          }`}
          title="Toggle Neuro-Symbolic Forensic Copilot"
        >
          <BrainCircuit
            className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-105 ${
              copilotOpen ? 'text-[#05282e]' : 'text-[#38bdf8]'
            }`}
          />
          <span className="hidden xs:inline sm:inline">Copilot</span>
        </button>

        {/* User Profile Dropdown */}
        {user && (
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center justify-center w-8 h-8 rounded-full transition-transform active:scale-95 duration-200 bg-white/10 border-2 border-white/20 hover:border-[#38bdf8] text-white hover:text-white shadow-sm"
            >
              <User className="w-4 h-4" />
            </button>
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#03132b] border border-white/15 rounded-2xl shadow-2xl py-2 z-50 animate-scale-in origin-top-right text-white">
                <div className="px-4 py-2 border-b border-white/10 mb-1">
                  <div className="text-xs font-bold text-white">{user.officer_id}</div>
                  <div className="text-[10px] font-mono text-slate-300 mt-0.5 uppercase tracking-wide flex justify-between">
                    <span>{user.role.replace('_', ' ')}</span>
                    <span className="text-[#38bdf8] font-semibold">#{user.badge_number}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors flex items-center space-x-2"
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

