import React, { useState, useRef, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { BrainCircuit, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TopHeader: React.FC = () => {
  const { isCaseSelected, copilotOpen, setCopilotOpen } = useCase();
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
    <header className="h-16 bg-white flex items-center justify-between px-6 select-none z-50 sticky top-0 transition-all header-merged-with-sidebar border-b-0 shadow-none">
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
          className="flex items-center space-x-3 hover:opacity-90 transition-opacity group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-black/60 border border-[#00daf3]/40 flex items-center justify-center shadow-[0_0_20px_rgba(0,218,243,0.25)] group-hover:shadow-[0_0_28px_rgba(0,218,243,0.45)] group-hover:border-[#00daf3]/70 transition-all">
            <img 
              src="/chronos-symbol.png" 
              alt="CHRONOS" 
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" 
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-extrabold text-base text-[#021024] tracking-wider leading-none">
              CHRONOS
            </span>
            <span className="text-[9px] font-mono text-[#052659] font-bold tracking-widest uppercase leading-tight mt-0.5">
              Forensic OS
            </span>
          </div>
        </button>
      </div>

      {/* Right Telemetry, Copilot, & User */}
      <div className="flex items-center space-x-3">
        {/* AI Copilot Button (Pill style) */}
        <button
          onClick={() => setCopilotOpen(!copilotOpen)}
          className={`group h-8 px-4 rounded-full text-xs font-semibold flex items-center space-x-2 transition-all duration-200 interactive-press ${
            copilotOpen
              ? 'bg-gradient-to-r from-[#00daf3] to-[#00b5cc] text-[#05282e] border border-transparent shadow-[0_0_18px_rgba(0,218,243,0.35)] font-bold'
              : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-sm'
          }`}
          title="Toggle Neuro-Symbolic Forensic Copilot"
        >
          <BrainCircuit
            className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-105 ${
              copilotOpen ? 'text-[#05282e]' : 'text-cyan-600'
            }`}
          />
          <span>Copilot</span>
        </button>

        {/* User Profile Dropdown */}
        {user && (
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center justify-center w-8 h-8 rounded-full transition-transform active:scale-95 duration-200 bg-white border-2 border-[#5483B3]/60 hover:border-[#052659] text-slate-600 hover:text-slate-900 shadow-sm"
            >
              <User className="w-4 h-4" />
            </button>
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-xl py-2 z-50 animate-scale-in origin-top-right">
                <div className="px-4 py-2 border-b border-slate-100 mb-1">
                  <div className="text-xs font-bold text-slate-900">{user.officer_id}</div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5 uppercase tracking-wide flex justify-between">
                    <span>{user.role.replace('_', ' ')}</span>
                    <span className="text-cyan-700 font-semibold">#{user.badge_number}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors flex items-center space-x-2"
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

