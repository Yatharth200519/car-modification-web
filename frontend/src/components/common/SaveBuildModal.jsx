import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { buildsApi } from '../../services/api.js';
import { Save, X, Share2, Check, Sparkles, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export function SaveBuildModal() {
  const { t } = useTranslation();
  const { config, currentCarId, isSaveModalOpen, setIsSaveModalOpen } = useCustomizer();
  const { user, isGuest } = useAuth();

  const [buildName, setBuildName] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedBuild, setSavedBuild] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isSaveModalOpen) return null;

  const carNameMap = {
    'thar-4x4': 'Mahindra Thar 4x4',
    'tata-nexon': 'Tata Nexon Tech',
    'swift-sport': 'Maruti Suzuki Swift RS',
    'verna-turbo': 'Hyundai Verna Turbo Fastback'
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isGuest) {
      setError('Guest mode: Please sign in or register to unlock permanent cloud garage storage and shareable codes.');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      const res = await buildsApi.save({
        carId: currentCarId,
        carName: carNameMap[currentCarId] || 'Custom Indian Car',
        name: buildName || `${carNameMap[currentCarId]} Custom Project`,
        notes,
        configuration: config
      });

      if (res.success && res.build) {
        setSavedBuild(res.build);
        // Fire celebration confetti
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to save build to cloud garage.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyCode = () => {
    if (!savedBuild) return;
    const shareUrl = `${window.location.origin}/?build=${savedBuild.shareCode}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setIsSaveModalOpen(false);
    setSavedBuild(null);
    setBuildName('');
    setNotes('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md glass-card rounded-3xl border border-white/10 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="p-2 rounded-xl bg-tuner-neon/20 text-tuner-neon">
              <Save className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Save Custom Build</h3>
              <p className="text-[11px] text-slate-400">Store in your cloud garage & generate share code</p>
            </div>
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-xl text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {savedBuild ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <Sparkles className="w-7 h-7" />
            </div>

            <div>
              <h4 className="text-lg font-bold text-white">{savedBuild.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">Build saved to {user?.name}'s Garage</p>
            </div>

            {/* Share Code Card */}
            <div className="p-4 rounded-2xl bg-carbon-900/90 border border-tuner-neon/40 flex items-center justify-between">
              <div className="text-left rtl:text-right">
                <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                  Shareable Build Code
                </div>
                <div className="text-xl font-extrabold font-mono text-tuner-neon tracking-wider">
                  {savedBuild.shareCode}
                </div>
              </div>
              <button
                onClick={handleCopyCode}
                className="px-3.5 py-2 rounded-xl bg-tuner-neon/20 hover:bg-tuner-neon/30 border border-tuner-neon/40 text-xs font-bold text-tuner-neon flex items-center space-x-1.5 rtl:space-x-reverse transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            {/* Scannable QR Code */}
            <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-carbon-900/80 border border-white/5 space-y-1.5">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&margin=4&data=${encodeURIComponent(
                  typeof window !== 'undefined'
                    ? `${window.location.origin}/?build=${savedBuild.shareCode}`
                    : savedBuild.shareCode
                )}`}
                alt="Scannable QR Code"
                className="w-24 h-24 rounded-lg bg-white p-1 shadow-md"
              />
              <span className="text-[10px] text-slate-400">Scan QR to load this build on any device</span>
            </div>

            <button
              onClick={handleClose}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 transition-colors"
            >
              Back to Studio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2 rtl:space-x-reverse">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Build Project Title
              </label>
              <input
                type="text"
                value={buildName}
                onChange={(e) => setBuildName(e.target.value)}
                placeholder={`e.g. My Blacked-out ${carNameMap[currentCarId]}`}
                className="w-full bg-carbon-900/80 text-xs rounded-xl px-3.5 py-2.5 text-slate-100 border border-white/10 focus:border-tuner-neon outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Custom Mod Notes & Specs
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Details on custom paint codes, tire offsets, suspension damping..."
                className="w-full bg-carbon-900/80 text-xs rounded-xl p-3 text-slate-100 border border-white/10 focus:border-tuner-neon outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase text-carbon-950 bg-gradient-to-r from-tuner-neon via-cyan-400 to-tuner-neon hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all disabled:opacity-50"
            >
              {isSaving ? 'Saving to Cloud Garage...' : 'Save & Generate Share Code'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
