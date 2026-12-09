import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { apiClient } from '../../lib/apiClient';
import { 
  Lock, 
  User, 
  Hash, 
  AlertTriangle, 
  Fingerprint, 
  Eye, 
  EyeOff, 
  KeyRound, 
  ChevronDown,
  Activity,
  Sparkles,
  ArrowRight,
  Sun,
  Moon
} from 'lucide-react';

// Demo credentials and offline bypass are strictly development-only.
const demoLoginEnabled = import.meta.env.DEV;
const demoOfficerId = 'OFF-8821';
const demoBadgeNumber = '7749';
const demoPasscode = 'chronos2026';

export const LoginScreen: React.FC = () => {
  const { login, loginOffline, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [officerId, setOfficerId] = useState(demoLoginEnabled ? demoOfficerId : '');
  const [badgeNumber, setBadgeNumber] = useState(demoLoginEnabled ? demoBadgeNumber : '');
  const [role, setRole] = useState('LEAD_DETECTIVE');
  const [showPassword, setShowPassword] = useState(false);
  const [passcode, setPasscode] = useState(demoLoginEnabled ? demoPasscode : '');
  const [error, setError] = useState<string | null>(null);
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    void apiClient.pingHealth();
  }, []);

  const clearFieldError = (field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validateFields = () => {
    const normalizedOfficerId = officerId.trim().toUpperCase();
    const normalizedBadgeNumber = badgeNumber.trim();
    const nextErrors: Record<string, string> = {};

    if (!normalizedOfficerId) {
      nextErrors.officerId = 'Officer ID is required.';
    } else if (!/^OFF-\d{4}$/.test(normalizedOfficerId)) {
      nextErrors.officerId = 'Use the format OFF-1234.';
    }

    if (!normalizedBadgeNumber) {
      nextErrors.badgeNumber = 'Badge number is required.';
    } else if (!/^\d{4,8}$/.test(normalizedBadgeNumber)) {
      nextErrors.badgeNumber = 'Enter 4 to 8 digits.';
    }

    if (!['LEAD_DETECTIVE', 'FIRST_RESPONDER', 'LAB_EXAMINER', 'PROSECUTOR', 'VAULT_CUSTODIAN'].includes(role)) {
      nextErrors.role = 'Select a valid sworn role.';
    }

    if (!passcode.trim()) {
      nextErrors.passcode = 'Passcode is required.';
    } else if (passcode.length < 8 || passcode.length > 64) {
      nextErrors.passcode = 'Passcode must be 8 to 64 characters.';
    }

    setFieldErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, normalizedOfficerId, normalizedBadgeNumber };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsNetworkError(false);

    const validation = validateFields();
    if (!validation.valid) return;

    const finalOfficerId = validation.normalizedOfficerId;
    const finalBadgeNumber = validation.normalizedBadgeNumber;
    const finalRole = role;
    const finalPasscode = passcode;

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
      const msg = err?.detail || err?.message || '';
      const isConnectionIssue = 
        Boolean(err?.isTimeout) ||
        msg.includes('timed out') ||
        msg.includes('Backend is not configured') ||
        msg.includes('Failed to fetch') || 
        msg.includes('NetworkError') || 
        msg.includes('Load failed') || 
        msg.includes('fetch') ||
        !msg;

      if (isConnectionIssue) {
        setIsNetworkError(true);
        setError('Authentication service is unavailable or waking up on Render. Retry in a moment or enter standalone simulation mode below.');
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
    navigate('/vision-gait?tab=gait');
  };

  const handleOfflineEnter = () => {
    setError(null);
    setIsNetworkError(false);
    loginOffline(role);
    sessionStorage.setItem('chronos_case_selected', 'true');
    navigate('/cases');
  };

  const handleResetDefaults = () => {
    setOfficerId(demoLoginEnabled ? demoOfficerId : '');
    setBadgeNumber(demoLoginEnabled ? demoBadgeNumber : '');
    setRole('LEAD_DETECTIVE');
    setPasscode(demoLoginEnabled ? demoPasscode : '');
    setError(null);
    setIsNetworkError(false);
    setFieldErrors({});
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-4 relative z-50 min-h-screen">
      {/* Top right theme toggle */}
      <div className="absolute top-3 sm:top-6 right-3 sm:right-6 z-50">
        <button
          type="button"
          data-theme-toggle="true"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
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
      
      {/* Subtle Background Forensic Grid Mesh */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-40 -z-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(84, 131, 179, 0.28) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Ambient Radial Glow */}
      <div className="absolute w-[540px] h-[540px] max-w-full bg-gradient-to-tr from-[#00daf3]/14 via-[#052659]/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Clean Glass Card */}
      <div className="w-full max-w-[440px] bg-white/98 backdrop-blur-2xl rounded-3xl border border-[#7da0ca]/45 shadow-[0_24px_50px_-12px_rgba(2,16,36,0.18),0_0_0_1px_rgba(255,255,255,0.95)] overflow-hidden transition-all duration-300 p-5 sm:p-7 md:p-8">
        
        {/* Card Header & Brand Emblem */}
        <div className="text-center mb-6">
          <div className="relative inline-block mb-3">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#00daf3]/80 shadow-[0_0_24px_rgba(0,218,243,0.35)] bg-black flex items-center justify-center p-1 mx-auto transition-transform duration-300 hover:scale-105">
              <img 
                src="/chronos-symbol.png" 
                alt="Project CHRONOS" 
                className="w-full h-full object-cover rounded-xl" 
              />
            </div>
          </div>

          <h1 className="text-2xl font-black text-[#021024] tracking-[0.12em] font-display">
            CHRONOS
          </h1>
          <div className="text-[11px] font-mono text-[#00daf3] uppercase tracking-widest font-semibold mt-0.5">
            Restricted Forensic Terminal
          </div>
          <div className="text-[10px] text-[#5483B3] tracking-wider uppercase mt-1">
            Reconstruct Truth • Preserve Evidence
          </div>

          {/* Quick Pre-filled Badge */}
          {demoLoginEnabled && <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00daf3]/10 border border-[#00daf3]/30 text-[10px] font-mono text-[#052659]">
            <Sparkles className="w-3 h-3 text-[#00daf3]" />
            <span>Credentials Pre-Loaded: OFF-8821 // 7749</span>
          </div>}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          
          {error && (
            <div className="space-y-2 p-3 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/25 text-[#c81e1e] text-xs animate-shake">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#ef4444]" />
                <span className="leading-relaxed font-medium">{error}</span>
              </div>
              {isNetworkError && (
                <button
                  type="button"
                  onClick={handleOfflineEnter}
                  className="w-full mt-2 py-1.5 px-3 rounded-lg bg-[#00daf3]/15 hover:bg-[#00daf3]/25 border border-[#00daf3]/40 text-[#052659] text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <span>Continue in Standalone Demo Mode &rarr;</span>
                </button>
              )}
            </div>
          )}

          {/* 2-Column Row for Officer ID & Badge Number */}
          <div className="grid grid-cols-2 gap-3">
            {/* Officer ID */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#5483B3] mb-1.5 uppercase tracking-wider">
                Officer ID
              </label>
              <div className="relative rounded-xl bg-[#f4f8fc] border border-[#cbdfeF] focus-within:border-[#00daf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#00daf3]/25 transition-all shadow-2xs">
                <User className="w-3.5 h-3.5 text-[#5483B3] absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={officerId}
                  onChange={(e) => { setOfficerId(e.target.value); clearFieldError('officerId'); }}
                  placeholder="OFF-8821"
                  required
                  maxLength={8}
                  autoComplete="username"
                  aria-invalid={Boolean(fieldErrors.officerId)}
                  aria-describedby={fieldErrors.officerId ? 'officer-id-error' : undefined}
                  className="w-full bg-transparent pl-8 pr-2 py-2.5 text-xs font-bold text-[#021024] placeholder-[#7da0ca] outline-none font-mono"
                />
              </div>
              {fieldErrors.officerId && <p id="officer-id-error" className="mt-1 text-[10px] text-red-600" role="alert">{fieldErrors.officerId}</p>}
            </div>

            {/* Badge Number */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#5483B3] mb-1.5 uppercase tracking-wider">
                Badge Number
              </label>
              <div className="relative rounded-xl bg-[#f4f8fc] border border-[#cbdfeF] focus-within:border-[#00daf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#00daf3]/25 transition-all shadow-2xs">
                <Hash className="w-3.5 h-3.5 text-[#5483B3] absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={badgeNumber}
                  onChange={(e) => { setBadgeNumber(e.target.value); clearFieldError('badgeNumber'); }}
                  placeholder="7749"
                  required
                  inputMode="numeric"
                  maxLength={8}
                  autoComplete="off"
                  aria-invalid={Boolean(fieldErrors.badgeNumber)}
                  aria-describedby={fieldErrors.badgeNumber ? 'badge-number-error' : undefined}
                  className="w-full bg-transparent pl-8 pr-2 py-2.5 text-xs font-bold text-[#021024] placeholder-[#7da0ca] outline-none font-mono"
                />
              </div>
              {fieldErrors.badgeNumber && <p id="badge-number-error" className="mt-1 text-[10px] text-red-600" role="alert">{fieldErrors.badgeNumber}</p>}
            </div>
          </div>

          {/* Sworn Role Selection */}
          <div>
            <label className="block text-[10px] font-mono font-bold text-[#5483B3] mb-1.5 uppercase tracking-wider">
              Sworn Role
            </label>
            <div className="relative rounded-xl bg-[#f4f8fc] border border-[#cbdfeF] focus-within:border-[#00daf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#00daf3]/25 transition-all shadow-2xs">
              <Fingerprint className="w-4 h-4 text-[#5483B3] absolute left-3 top-3 pointer-events-none" />
              <select
                value={role}
                onChange={(e) => { setRole(e.target.value); clearFieldError('role'); }}
                required
                aria-invalid={Boolean(fieldErrors.role)}
                aria-describedby={fieldErrors.role ? 'role-error' : undefined}
                className="w-full bg-transparent pl-9 pr-8 py-2.5 text-xs font-bold text-[#021024] outline-none appearance-none cursor-pointer"
              >
                <option value="LEAD_DETECTIVE">Lead Detective (Full Access)</option>
                <option value="FIRST_RESPONDER">First Responder</option>
                <option value="LAB_EXAMINER">Lab Examiner</option>
                <option value="PROSECUTOR">Prosecutor</option>
                <option value="VAULT_CUSTODIAN">Vault Custodian</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#5483B3] absolute right-3 top-3.5 pointer-events-none" />
            </div>
            {fieldErrors.role && <p id="role-error" className="mt-1 text-[10px] text-red-600" role="alert">{fieldErrors.role}</p>}
          </div>

          {/* Passcode */}
          <div>
            <label className="block text-[10px] font-mono font-bold text-[#5483B3] mb-1.5 uppercase tracking-wider">
              Passcode
            </label>
            <div className="relative rounded-xl bg-[#f4f8fc] border border-[#cbdfeF] focus-within:border-[#00daf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#00daf3]/25 transition-all shadow-2xs">
              <Lock className="w-3.5 h-3.5 text-[#5483B3] absolute left-3 top-3 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                value={passcode}
                onChange={(e) => { setPasscode(e.target.value); clearFieldError('passcode'); }}
                placeholder="••••••••••••"
                required
                minLength={8}
                maxLength={64}
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.passcode)}
                aria-describedby={fieldErrors.passcode ? 'passcode-error' : undefined}
                className="w-full bg-transparent pl-8 pr-9 py-2.5 text-xs font-bold text-[#021024] placeholder-[#7da0ca] outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-3 text-[#7da0ca] hover:text-[#052659] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            {fieldErrors.passcode && <p id="passcode-error" className="mt-1 text-[10px] text-red-600" role="alert">{fieldErrors.passcode}</p>}
          </div>

          {/* Passcode helper & Reset Defaults row */}
          <div className="flex items-center justify-between text-[11px] font-mono text-[#5483B3] px-1 pt-0.5">
            {demoLoginEnabled && <span>
              Passcode: <strong className="text-[#021024]">chronos2026</strong>
            </span>}
            <button
              type="button"
              onClick={handleResetDefaults}
              className="text-[#052659] hover:text-[#00daf3] hover:underline transition-colors cursor-pointer font-semibold"
            >
              Reset Defaults
            </button>
          </div>

          {/* Primary Action Button */}
          <div className="pt-2 space-y-2">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-forensic-primary w-full py-3 px-4 rounded-xl font-black text-xs tracking-wider uppercase flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound 
                    className="w-4 h-4 shrink-0" 
                    style={{ color: '#00daf3', stroke: '#00daf3' }} 
                  />
                  <span 
                    className="font-black tracking-wider uppercase text-xs" 
                    style={{ color: '#ffffff' }}
                  >
                    Authorize Access
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/70 ml-1" />
                </>
              )}
            </button>

            {/* Direct 1-Click Launch into Vision & Gait */}
            {demoLoginEnabled && <button
              type="button"
              onClick={handleDirectVisionGait}
              disabled={isLoading}
              className="w-full py-2.5 px-3 rounded-xl bg-[#00daf3]/10 hover:bg-[#00daf3]/20 border border-[#00daf3]/40 text-[#052659] font-bold text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
            >
              <Activity className="w-3.5 h-3.5 text-[#00daf3]" />
              <span>Instant Launch: Vision & Gait Studio</span>
            </button>}

            {/* Simulation Demo Mode Button */}
            {demoLoginEnabled && <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={isLoading}
              className="w-full py-2.5 px-3 rounded-xl border border-[#cbdfeF] hover:border-[#00daf3]/60 bg-white hover:bg-[#f4f8fc] text-[#5483B3] hover:text-[#052659] text-xs font-bold font-mono transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
            >
              <Fingerprint className="w-3.5 h-3.5 text-[#00daf3]" />
              <span>Instant Simulation Demo Mode &rarr;</span>
            </button>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
