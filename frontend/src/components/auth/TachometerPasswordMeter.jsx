import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Gauge } from 'lucide-react';

export function TachometerPasswordMeter({ password = '', inputRef = null }) {
  const { t } = useTranslation();
  const [syncedPass, setSyncedPass] = useState(password);

  useEffect(() => {
    setSyncedPass(password);
  }, [password]);

  // Sync with DOM input directly for browser autofill on mount
  useEffect(() => {
    const checkDom = () => {
      if (inputRef?.current?.value !== undefined && inputRef.current.value !== syncedPass) {
        setSyncedPass(inputRef.current.value);
      }
    };
    checkDom();
    const interval = setInterval(checkDom, 150);
    const timer = setTimeout(() => clearInterval(interval), 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [inputRef, syncedPass]);

  const activePassword = password || syncedPass || (inputRef?.current?.value || '');

  // Calculate dynamic boost gauge password strength
  const evaluateStrength = (pass) => {
    const len = pass ? pass.length : 0;

    // 0 chars: "Idle" (0 bars lit, muted grey)
    if (len === 0) {
      return {
        score: 0,
        label: 'Idle',
        color: 'text-slate-500',
        bars: [
          { active: false, bg: 'bg-white/10', glow: '' },
          { active: false, bg: 'bg-white/10', glow: '' },
          { active: false, bg: 'bg-white/10', glow: '' }
        ]
      };
    }

    const hasLetters = /[a-zA-Z]/.test(pass);
    const hasNumbers = /[0-9]/.test(pass);
    const hasSymbols = /[^a-zA-Z0-9]/.test(pass);
    const hasMixedCase = /[a-z]/.test(pass) && /[A-Z]/.test(pass);

    // 10+ chars (with mixed case/numbers/symbols): "Turbo Boost" (all 3 bars lit in glowing cyan / emerald)
    const isTurbo = len >= 10 && ((hasMixedCase && (hasNumbers || hasSymbols)) || (hasLetters && hasNumbers && hasSymbols));

    // 6-9 chars (or letters + numbers, or 10+ without full diversity): "Mid Boost" (2 bars lit in amber)
    const isMid = len >= 6 || (hasLetters && hasNumbers) || len >= 10;

    if (isTurbo) {
      return {
        score: 3,
        label: 'Turbo Boost',
        color: 'text-cyan-400',
        bars: [
          { active: true, bg: 'bg-orange-500', glow: 'shadow-[0_0_10px_rgba(249,115,22,0.7)]' },
          { active: true, bg: 'bg-amber-400', glow: 'shadow-[0_0_10px_rgba(234,179,8,0.7)]' },
          { active: true, bg: 'bg-cyan-400', glow: 'shadow-[0_0_14px_rgba(6,182,212,0.85)]' }
        ]
      };
    } else if (isMid) {
      return {
        score: 2,
        label: 'Mid Boost',
        color: 'text-amber-400',
        bars: [
          { active: true, bg: 'bg-orange-500', glow: 'shadow-[0_0_10px_rgba(249,115,22,0.7)]' },
          { active: true, bg: 'bg-amber-400', glow: 'shadow-[0_0_10px_rgba(234,179,8,0.7)]' },
          { active: false, bg: 'bg-white/10', glow: '' }
        ]
      };
    } else {
      // 1-5 chars: "Low Octane" (1 bar lit in red/orange #f97316)
      return {
        score: 1,
        label: 'Low Octane',
        color: 'text-orange-500',
        bars: [
          { active: true, bg: 'bg-orange-500', glow: 'shadow-[0_0_10px_rgba(249,115,22,0.7)]' },
          { active: false, bg: 'bg-white/10', glow: '' },
          { active: false, bg: 'bg-white/10', glow: '' }
        ]
      };
    }
  };

  const strength = evaluateStrength(activePassword);

  return (
    <div className="w-full mt-2.5 p-3 rounded-xl bg-carbon-900/60 border border-white/5">
      <div className="flex items-center justify-between text-xs mb-1.5">
        <div className="flex items-center space-x-1.5 rtl:space-x-reverse text-slate-400">
          <Gauge className="w-3.5 h-3.5 text-tuner-neon" />
          <span className="font-medium tracking-wide uppercase text-[10px] text-slate-300">
            {t('passwordStrength')}
          </span>
        </div>
        <span className={`font-mono text-xs font-bold tracking-wider transition-colors duration-200 ${strength.color}`}>
          {strength.label}
        </span>
      </div>

      {/* RPM Tachometer Boost Segment Bars (Animated Transitions & Glowing Shadow) */}
      <div className="grid grid-cols-3 gap-2 h-2 w-full mt-1">
        {strength.bars.map((bar, i) => (
          <div
            key={i}
            className={`h-full rounded-full transition-all duration-300 ease-out ${
              bar.active ? `${bar.bg} ${bar.glow}` : 'bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default TachometerPasswordMeter;
