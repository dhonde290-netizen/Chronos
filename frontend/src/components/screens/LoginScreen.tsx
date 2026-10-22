import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, Hash, AlertTriangle, Fingerprint, Eye, EyeOff, Sparkles } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login, loginOffline, isLoading } = useAuth();
  const navigate = useNavigate();

  const [officerId, setOfficerId] = useState('OFF-8821');
  const [badgeNumber, setBadgeNumber] = useState('7749');
  const [role, setRole] = useState('LEAD_DETECTIVE');
  const [showPassword, setShowPassword] = useState(false);
  const [passcode, setPasscode] = useState('chronos2026');
  const [error, setError] = useState<string | null>(null);
  const [isNetworkError, setIsNetworkError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsNetworkError(false);

    if (!officerId || !badgeNumber || !role || !passcode) {
      setError('All fields are required to authenticate.');
      return;
    }

    try {
      await login({
        officer_id: officerId,
        badge_number: badgeNumber,
        role: role,
        passcode: passcode,
      });
      sessionStorage.removeItem('chronos_case_selected');
      navigate('/cases');
    } catch (err: any) {
      const msg = err.detail || err.message || '';
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || !msg) {
        setIsNetworkError(true);
        setError('Cannot connect to CHRONOS backend (http://localhost:8000). The Python FastAPI server must be running.');
      } else {
        setIsNetworkError(false);
        setError(msg || 'Authentication failed. Please verify credentials.');
      }
    }
  };

  const handleQuickDemoLogin = async () => {
    setOfficerId('OFF-8821');
    setBadgeNumber('7749');
    setRole('LEAD_DETECTIVE');
    setPasscode('chronos2026');
    setError(null);

    try {
      await login({
        officer_id: 'OFF-8821',
        badge_number: '7749',
        role: 'LEAD_DETECTIVE',
        passcode: 'chronos2026',
      });
      sessionStorage.removeItem('chronos_case_selected');
      navigate('/cases');
    } catch (err: any) {
      setError(err.detail || err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleOfflineEnter = () => {
    loginOffline(role);
    sessionStorage.removeItem('chronos_case_selected');
    navigate('/cases');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-50 min-h-screen">
      
      {/* Centered glass card */}
      <div className="w-full max-w-md bg-[#121418]/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-8 pb-6 text-center border-b border-white/5 bg-[#0e1015]/50">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#00daf3]/40 mx-auto mb-4 shadow-[0_0_35px_rgba(0,218,243,0.25)] bg-black/90 flex items-center justify-center p-1.5 transition-transform duration-500 hover:scale-105">
            <img 
              src="/chronos-symbol.png" 
              alt="Project CHRONOS" 
              className="w-full h-full object-cover rounded-xl" 
            />
          </div>
          <h1 className="text-2xl font-extrabold text-[#f0f2f5] tracking-tight mb-1 font-display">
            CHRONOS
          </h1>
          <div className="text-[11px] font-mono text-[#00daf3] uppercase tracking-widest">
            Restricted Forensic Terminal
          </div>
          <div className="text-[10px] text-[var(--theme-text-muted)] tracking-wider uppercase mt-1">
            Reconstruct Truth • Preserve Evidence
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          
          {error && (
            <div className="space-y-2 p-3 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20 text-[#ef4444] text-xs">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
              {isNetworkError && (
                <button
                  type="button"
                  onClick={handleOfflineEnter}
                  className="w-full mt-2 py-1.5 px-3 rounded bg-[#00daf3]/15 hover:bg-[#00daf3]/25 border border-[#00daf3]/40 text-[#00daf3] text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5"
                >
                  <span>Continue in Standalone Demo Mode &rarr;</span>
                </button>
              )}
            </div>
          )}

          <div className="space-y-4">
            {/* Officer ID */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1.5 uppercase">Officer ID</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={officerId}
                  onChange={(e) => setOfficerId(e.target.value)}
                  placeholder="e.g. OFF-8821"
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-3 py-2 text-sm text-[#e2e4e9] placeholder-[#626a78] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Badge Number */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1.5 uppercase">Badge Number</label>
              <div className="relative">
                <Hash className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={badgeNumber}
                  onChange={(e) => setBadgeNumber(e.target.value)}
                  placeholder="e.g. 7749"
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-3 py-2 text-sm text-[#e2e4e9] placeholder-[#626a78] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Sworn Role */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1.5 uppercase">Sworn Role</label>
              <div className="relative">
                <Fingerprint className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-3 py-2 text-sm text-[#e2e4e9] outline-none transition-colors appearance-none"
                >
                  <option value="FIRST_RESPONDER">First Responder</option>
                  <option value="LEAD_DETECTIVE">Lead Detective</option>
                  <option value="LAB_EXAMINER">Lab Examiner</option>
                  <option value="PROSECUTOR">Prosecutor</option>
                  <option value="VAULT_CUSTODIAN">Vault Custodian</option>
                </select>
              </div>
            </div>

            {/* Passcode */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1.5 uppercase">Passcode</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-10 py-2 text-sm text-[#e2e4e9] placeholder-[#626a78] outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 text-[#626a78] hover:text-[#00daf3] focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#949ca8] font-mono mt-1.5">
                <span>Passcode: <span className="text-[#00daf3] font-semibold">chronos2026</span></span>
                <button
                  type="button"
                  onClick={() => {
                    setOfficerId('OFF-8821');
                    setBadgeNumber('7749');
                    setRole('LEAD_DETECTIVE');
                    setPasscode('chronos2026');
                    setError(null);
                    setIsNetworkError(false);
                  }}
                  className="text-[#00daf3] hover:underline"
                >
                  Reset Defaults
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-sm transition-all shadow-[0_0_15px_rgba(0,218,243,0.3)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center space-x-2 cursor-pointer"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#05282e]/20 border-t-[#05282e] rounded-full animate-spin" />
            ) : (
              <span>Authorize Access</span>
            )}
          </button>

          {/* Quick 1-Click Demo Login Button */}
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            disabled={isLoading}
            className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-[#00daf3]/30 text-[#00daf3] font-semibold text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Detective Demo Login (OFF-8821)</span>
          </button>
        </form>

        <div className="px-8 py-4 bg-[#0e1015]/80 text-[10px] text-center font-mono text-[#626a78] border-t border-white/5">
          Authorized Sworn Personnel Terminal // Passcode: <span className="text-[#949ca8]">chronos2026</span>
        </div>
      </div>
    </div>
  );
};
