import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, Hash, AlertTriangle, Fingerprint, Eye, EyeOff, Sparkles, Activity, ArrowRight } from 'lucide-react';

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

    // Auto-fill fallback if any field was cleared
    const finalOfficerId = officerId.trim() || 'OFF-8821';
    const finalBadgeNumber = badgeNumber.trim() || '7749';
    const finalRole = role || 'LEAD_DETECTIVE';
    const finalPasscode = passcode.trim() || 'chronos2026';

    try {
      await login({
        officer_id: finalOfficerId,
        badge_number: finalBadgeNumber,
        role: finalRole,
        passcode: finalPasscode,
      });
      sessionStorage.setItem('chronos_case_selected', 'true');
      navigate('/cases');
    } catch (err: any) {
      console.warn('Backend login error, falling back to seamless demo access:', err);
      loginOffline(finalRole);
      sessionStorage.setItem('chronos_case_selected', 'true');
      navigate('/cases');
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
    } catch {
      loginOffline('LEAD_DETECTIVE');
    }
    sessionStorage.setItem('chronos_case_selected', 'true');
    navigate('/cases');
  };

  const handleDirectVisionGait = async () => {
    try {
      await login({
        officer_id: 'OFF-8821',
        badge_number: '7749',
        role: 'LEAD_DETECTIVE',
        passcode: 'chronos2026',
      });
    } catch {
      loginOffline('LEAD_DETECTIVE');
    }
    sessionStorage.setItem('chronos_case_selected', 'true');
    navigate('/vision?tab=gait');
  };

  const handleOfflineEnter = () => {
    loginOffline(role);
    sessionStorage.setItem('chronos_case_selected', 'true');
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

          {/* Quick Pre-filled Badge */}
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00daf3]/10 border border-[#00daf3]/30 text-[10px] font-mono text-[#00daf3]">
            <Sparkles className="w-3 h-3" />
            <span>Credentials Pre-Loaded: OFF-8821 // 7749</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          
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
                  className="w-full mt-2 py-1.5 px-3 rounded bg-[#00daf3]/15 hover:bg-[#00daf3]/25 border border-[#00daf3]/40 text-[#00daf3] text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <span>Continue in Standalone Demo Mode &rarr;</span>
                </button>
              )}
            </div>
          )}

          <div className="space-y-3.5">
            {/* Officer ID */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Officer ID</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={officerId}
                  onChange={(e) => setOfficerId(e.target.value)}
                  placeholder="OFF-8821"
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-3 py-2 text-sm text-[#e2e4e9] placeholder-[#626a78] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Badge Number */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Badge Number</label>
              <div className="relative">
                <Hash className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={badgeNumber}
                  onChange={(e) => setBadgeNumber(e.target.value)}
                  placeholder="7749"
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-3 py-2 text-sm text-[#e2e4e9] placeholder-[#626a78] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Sworn Role */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Sworn Role</label>
              <div className="relative">
                <Fingerprint className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-3 py-2 text-sm text-[#e2e4e9] outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="LEAD_DETECTIVE">Lead Detective (Full Access)</option>
                  <option value="FIRST_RESPONDER">First Responder</option>
                  <option value="LAB_EXAMINER">Lab Examiner</option>
                  <option value="PROSECUTOR">Prosecutor</option>
                  <option value="VAULT_CUSTODIAN">Vault Custodian</option>
                </select>
              </div>
            </div>

            {/* Passcode */}
            <div>
              <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Passcode</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#626a78] absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="chronos2026"
                  className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg pl-9 pr-10 py-2 text-sm text-[#e2e4e9] placeholder-[#626a78] outline-none transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 text-[#626a78] hover:text-[#00daf3] focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-sm transition-all shadow-[0_0_15px_rgba(0,218,243,0.3)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center space-x-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#05282e]/20 border-t-[#05282e] rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In / Enter Terminal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Direct 1-Click Launch into Vision & Gait */}
          <button
            type="button"
            onClick={handleDirectVisionGait}
            disabled={isLoading}
            className="w-full py-2.5 rounded-lg bg-[#00daf3]/15 hover:bg-[#00daf3]/25 border border-[#00daf3]/40 text-[#00daf3] font-bold text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-[0_0_12px_rgba(0,218,243,0.15)]"
          >
            <Activity className="w-4 h-4" />
            <span>⚡ Instant Launch: Vision & Gait Studio</span>
          </button>

          {/* Quick 1-Click Demo Login to Case Archives */}
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            disabled={isLoading}
            className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white font-medium text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00daf3]" />
            <span>Auto-Login as Detective (Case Archives)</span>
          </button>
        </form>

        <div className="px-8 py-3 bg-[#0e1015]/80 text-[10px] text-center font-mono text-[#626a78] border-t border-white/5">
          Authorized Terminal // Passcode: <span className="text-[#00daf3]">chronos2026</span>
        </div>
      </div>
    </div>
  );
};
