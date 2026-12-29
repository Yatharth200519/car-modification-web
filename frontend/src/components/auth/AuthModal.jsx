import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, User, Eye, EyeOff, Zap, AlertCircle, Compass, Sparkles } from 'lucide-react';
import { TiltCard } from './TiltCard.jsx';
import { TachometerPasswordMeter } from './TachometerPasswordMeter.jsx';
import { LanguageSwitcher } from '../common/LanguageSwitcher.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';

export function AuthModal() {
  const { t } = useTranslation();
  const { login, register, continueAsGuest, setFocusTarget, setIsIgniting } = useAuth();
  const { playIgniteSound, playPartSnap } = useAudio();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  // Sync browser autofilled inputs on mount & intervals so they register immediately
  useEffect(() => {
    const syncAutofill = () => {
      if (emailInputRef.current) {
        const val = emailInputRef.current.value || '';
        if (val && val !== formData.email) {
          setFormData(prev => ({ ...prev, email: val }));
        }
      }
      if (passwordInputRef.current) {
        const val = passwordInputRef.current.value || '';
        if (val && val !== formData.password) {
          setFormData(prev => ({ ...prev, password: val }));
        }
      }
    };

    syncAutofill();
    const t1 = setTimeout(syncAutofill, 50);
    const t2 = setTimeout(syncAutofill, 150);
    const t3 = setTimeout(syncAutofill, 350);
    const t4 = setTimeout(syncAutofill, 700);
    const t5 = setTimeout(syncAutofill, 1200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [formData.email, formData.password]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        playIgniteSound();
        setIsIgniting(true);

        await new Promise(res => setTimeout(res, 500)); // Sync with turbine light sweep
        await login({ email: formData.email, password: formData.password });
      } else {
        playIgniteSound();
        setIsIgniting(true);
        await new Promise(res => setTimeout(res, 500));
        await register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone
        });
      }
    } catch (err) {
      setIsIgniting(false);
      let msg = err.message || 'Authentication error. Please check your credentials.';
      if (
        msg.includes('Failed to fetch') ||
        msg.includes('NetworkError') ||
        msg.includes('ECONNREFUSED') ||
        msg.includes('Failed to load')
      ) {
        msg = 'Backend API server offline (Port 5000). Please ensure server is running or use "Continue as Guest".';
      }
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestEntry = () => {
    playPartSnap();
    playIgniteSound();
    setIsIgniting(true);
    setTimeout(() => {
      continueAsGuest();
      setIsIgniting(false);
    }, 450);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-t from-carbon-950/80 via-transparent to-carbon-950/50 backdrop-blur-[2px]">
      <div className="w-full max-w-md">
        <TiltCard className="p-6 sm:p-8">
          {/* Top Bar with Brand Badge & 22-Language Switcher (Fixed spacing & truncation) */}
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center space-x-2.5 rtl:space-x-reverse min-w-0 flex-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-tuner-neon to-cyan-500 flex items-center justify-center shadow-lg shadow-tuner-neon/20 shrink-0">
                <Zap className="w-4 h-4 text-carbon-950 fill-carbon-950" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm font-extrabold tracking-widest text-white uppercase truncate">
                  {t('appTitle')}
                </h1>
                <p className="text-[10px] text-tuner-neon font-medium tracking-wider truncate">
                  {t('tagline')}
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <LanguageSwitcher compact={true} />
            </div>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {mode === 'login' ? t('loginTitle') : t('registerTitle')}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'login' ? t('loginSubtitle') : t('registerSubtitle')}
            </p>
          </div>

          {/* Error Banner with AlertCircle */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-start space-x-2.5 rtl:space-x-reverse animate-in fade-in slide-in-from-top-1 duration-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="flex-1 leading-relaxed font-medium">{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  {t('namePlaceholder')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3.5 rtl:left-auto rtl:right-3.5 text-slate-400" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-carbon-900/90 text-sm text-slate-100 rounded-xl pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-3 border border-white/10 focus:border-tuner-neon focus:ring-1 focus:ring-tuner-neon outline-none transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>
            )}

            {/* Email / Phone Input with Amber DRL feedback */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                {t('emailPlaceholder')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 rtl:left-auto rtl:right-3.5 text-slate-400" />
                <input
                  ref={emailInputRef}
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  onInput={(e) => {
                    const val = e.target.value;
                    if (val !== formData.email) setFormData(prev => ({ ...prev, email: val }));
                  }}
                  onFocus={() => setFocusTarget('email')} // Turns on Car Amber DRLs
                  onBlur={() => setFocusTarget('none')}
                  placeholder="tuner@garage3d.in"
                  className="w-full bg-carbon-900/90 text-sm text-slate-100 rounded-xl pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-3 border border-white/10 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none transition-all placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Password with Privacy Shutter feedback */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                {t('passwordPlaceholder')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 rtl:left-auto rtl:right-3.5 text-slate-400" />
                <input
                  ref={passwordInputRef}
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  onInput={(e) => {
                    const val = e.target.value;
                    if (val !== formData.password) setFormData(prev => ({ ...prev, password: val }));
                  }}
                  onFocus={() => setFocusTarget('password')} // Activates 3D Tint Privacy Shutter
                  onBlur={() => setFocusTarget('none')}
                  placeholder="••••••••"
                  className="w-full bg-carbon-900/90 text-sm text-slate-100 rounded-xl pl-10 pr-11 rtl:pl-11 rtl:pr-10 py-3 border border-white/10 focus:border-tuner-neon focus:ring-1 focus:ring-tuner-neon outline-none transition-all placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 rtl:right-auto rtl:left-3.5 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Dynamic Boost Gauge Strength Meter (Synced with state & DOM autofill) */}
              <TachometerPasswordMeter password={formData.password} inputRef={passwordInputRef} />
            </div>

            {/* Ignite / Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide text-carbon-950 bg-gradient-to-r from-tuner-neon via-cyan-400 to-tuner-neon hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all transform active:scale-[0.98] flex items-center justify-center space-x-2 rtl:space-x-reverse disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 fill-carbon-950" />
              <span>
                {isSubmitting
                  ? 'Igniting Turbine...'
                  : mode === 'login'
                  ? t('igniteButton')
                  : t('registerButton')}
              </span>
            </button>
          </form>

          {/* Guest Test-Drive Instant Mode */}
          <div className="mt-4 pt-4 border-t border-white/10 text-center">
            <button
              type="button"
              onClick={handleGuestEntry}
              className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center justify-center space-x-2 rtl:space-x-reverse cursor-pointer"
            >
              <Compass className="w-4 h-4 text-tuner-neon" />
              <span>{t('guestButton')}</span>
            </button>
          </div>

          {/* Toggle between Login and Register */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrorMessage('');
              }}
              className="text-xs text-slate-400 hover:text-tuner-neon font-medium transition-colors cursor-pointer"
            >
              {mode === 'login' ? t('needAccount') : t('alreadyHaveAccount')}
            </button>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}

export default AuthModal;
