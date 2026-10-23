import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Shield, Lock, User, Hash, AlertTriangle, Fingerprint, Eye, EyeOff, Sun, Moon } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [officerId, setOfficerId] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [role, setRole] = useState('lead_detective');
  const [showPassword, setShowPassword] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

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
      navigate('/');
    } catch (err: any) {
      setError(err.detail || err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-50 min-h-screen">
      {/* Top right theme toggle */}
      <div className="absolute top-6 right-6 z-50">
        <button
          type="button"
          data-theme-toggle="true"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
            theme === 'dark'
              ? 'bg-[#121418]/80 text-[#949ca8] hover:text-[#f0f2f5] border border-white/10 hover:border-white/20 shadow-lg'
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
      </div>
      
      {/* Centered glass card */}
      <div className="w-full max-w-md bg-[#121418]/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-8 pb-6 text-center border-b border-white/5 bg-[#0e1015]/50">
          <div className="w-16 h-16 rounded-2xl bg-[#00daf3]/10 border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3] mx-auto mb-4 shadow-[0_0_25px_rgba(0,218,243,0.15)]">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#f0f2f5] tracking-tight mb-1">
            CHRONOS
          </h1>
          <div className="text-xs font-mono text-[#00daf3] uppercase tracking-widest">
            Restricted Access
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          
          {error && (
            <div className="flex items-start space-x-3 p-3 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20 text-[#ef4444] text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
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
                  <option value="first_responder">First Responder</option>
                  <option value="lead_detective">Lead Detective</option>
                  <option value="lab_examiner">Lab Examiner</option>
                  <option value="prosecutor">Prosecutor</option>
                  <option value="vault_custodian">Vault Custodian</option>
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
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-sm transition-all shadow-[0_0_15px_rgba(0,218,243,0.3)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#05282e]/20 border-t-[#05282e] rounded-full animate-spin" />
            ) : (
              <span>Authorize Access</span>
            )}
          </button>
        </form>

        <div className="px-8 py-4 bg-[#0e1015]/80 text-[10px] text-center font-mono text-[#626a78] border-t border-white/5">
          Unauthorized access is prohibited under Penal Code 502(c).
        </div>
      </div>
    </div>
  );
};
