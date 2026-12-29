import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { ShieldCheck, Lock, Database, Key, Server, X } from 'lucide-react';

export function PrivacyModal() {
  const { isPrivacyModalOpen, setIsPrivacyModalOpen } = useCustomizer();

  if (!isPrivacyModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-xl glass-card rounded-3xl border border-white/10 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <div className="flex items-center space-x-2.5 rtl:space-x-reverse">
            <div className="p-2.5 rounded-xl bg-tuner-neon/20 text-tuner-neon">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Application Security & Data Safety</h3>
              <p className="text-[11px] text-slate-400">Enterprise defense-in-depth architecture</p>
            </div>
          </div>
          <button
            onClick={() => setIsPrivacyModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-2xl bg-carbon-900/60 border border-white/5 flex items-start space-x-3 rtl:space-x-reverse">
            <Lock className="w-5 h-5 text-tuner-neon shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white mb-0.5">Bcrypt Password Hashing (Salt Rounds ≥ 12)</div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Your passwords are never stored or logged in plain text. Every password undergoes cryptographic hashing using 12+ salt rounds, rendering them immune to rainbow tables and offline dictionary attacks.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-carbon-900/60 border border-white/5 flex items-start space-x-3 rtl:space-x-reverse">
            <Key className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white mb-0.5">HttpOnly, SameSite=Strict JWT Cookies</div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                We avoid vulnerable `localStorage` tokens. Session credentials are encrypted as short-lived JSON Web Tokens enclosed within `HttpOnly`, `SameSite=Strict` cookies, completely impervious to JavaScript XSS theft.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-carbon-900/60 border border-white/5 flex items-start space-x-3 rtl:space-x-reverse">
            <Server className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white mb-0.5">Strict HTTP Headers & Rate Limiting</div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Hardened with `helmet` Content Security Policy, strict origin CORS verification, anti-clickjacking guards, prototype pollution strippers, and tiered IP rate limiters on sensitive authentication endpoints.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-carbon-900/60 border border-white/5 flex items-start space-x-3 rtl:space-x-reverse">
            <Database className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white mb-0.5">Atomic JSON Storage & Privacy Guarantee</div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                All garage build parameters and specifications are persisted via isolated atomic file-based writes with zero SQL injection risk. We never sell or share user configuration telemetry with third-party advertisers.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
          <button
            onClick={() => setIsPrivacyModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-tuner-neon text-carbon-950 font-bold text-xs hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
