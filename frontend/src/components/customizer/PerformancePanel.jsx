import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { Flame, ShieldAlert, Wind } from 'lucide-react';

export function PerformancePanel() {
  const { t } = useTranslation();
  const { config, updateConfig, currentCarId, isRevving, triggerExhaustRev } = useCustomizer();
  const { playPartSnap, playRevSound } = useAudio();

  const handleTestRev = () => {
    triggerExhaustRev();
    playRevSound(config.exhaust);
  };

  const exhaustOptions = [
    { id: 'stock', name: 'OEM BS6 Compliant', desc: 'Full Catalytic Filtration (Quiet)' },
    { id: 'sport-catback', name: 'Cat-Back Dual Carbon', desc: 'Throaty Mid-Range Growl' },
    { id: 'valvetronic', name: 'Wireless Valvetronic', desc: 'Dual-Mode Silent / Roar Switch' },
    { id: 'straight-pipe-decat', name: 'Straight Pipe Decat', desc: 'Decibel Breaker (Track Only)' }
  ];

  return (
    <div className="space-y-4">
      {/* Exhaust System */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Performance Exhaust
          </label>
          <button
            onClick={handleTestRev}
            disabled={isRevving}
            className={`flex items-center space-x-1.5 rtl:space-x-reverse px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-md ${
              isRevving
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-carbon-950 shadow-[0_0_15px_rgba(249,115,22,0.6)] animate-pulse'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
            }`}
          >
            <Flame className={`w-3.5 h-3.5 ${isRevving ? 'text-carbon-950 animate-bounce' : 'text-amber-400'}`} />
            <span>{isRevving ? 'Revving...' : 'Test Exhaust Rev'}</span>
          </button>
        </div>

        <div className="space-y-2">
          {exhaustOptions.map(ex => (
            <button
              key={ex.id}
              onClick={() => {
                playPartSnap();
                updateConfig('exhaust', ex.id);
              }}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left rtl:text-right transition-all ${
                config.exhaust === ex.id
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div>
                <div className="text-xs font-bold">{ex.name}</div>
                <div className="text-[10px] opacity-75">{ex.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {config.exhaust === 'straight-pipe-decat' && (
          <div className="mt-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] flex items-start space-x-2 rtl:space-x-reverse">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">RTO Critical Warning: </span>
              Straight pipe decat violates Central Motor Vehicle Rules (Rule 120) & Section 190(2). Fines up to ₹10,000 + RC suspension on public roads. Track use only.
            </div>
          </div>
        )}
      </div>

      {/* Aerodynamics & Body Addons */}
      <div className="pt-2 border-t border-white/10 space-y-3">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Aero & Expedition Addons
        </label>

        {/* Thar Bullbar */}
        {currentCarId === 'thar-4x4' && (
          <div className="flex items-center justify-between p-2 rounded-xl bg-carbon-900/40 border border-white/5">
            <div>
              <div className="text-xs font-semibold text-slate-200">Heavy Winch Bumper</div>
              <div className="text-[10px] text-slate-400">Off-road trail recovery bumper</div>
            </div>
            <button
              onClick={() => {
                playPartSnap();
                updateConfig('bullbar', !config.bullbar);
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                config.bullbar ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  config.bullbar ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}

        {/* Thar Roof Rack */}
        {currentCarId === 'thar-4x4' && (
          <div className="flex items-center justify-between p-2 rounded-xl bg-carbon-900/40 border border-white/5">
            <div>
              <div className="text-xs font-semibold text-slate-200">Expedition Roof Basket</div>
              <div className="text-[10px] text-slate-400">Jerry-can and overland gear mount</div>
            </div>
            <button
              onClick={() => {
                playPartSnap();
                updateConfig('roofRack', !config.roofRack);
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                config.roofRack ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  config.roofRack ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}

        {/* Spoilers for Swift, Verna, Nexon */}
        {currentCarId !== 'thar-4x4' && (
          <div className="flex items-center justify-between p-2 rounded-xl bg-carbon-900/40 border border-white/5">
            <div>
              <div className="text-xs font-semibold text-slate-200">Carbon Aero Spoiler</div>
              <div className="text-[10px] text-slate-400">High-speed stability downforce wing</div>
            </div>
            <button
              onClick={() => {
                playPartSnap();
                updateConfig('spoiler', !config.spoiler);
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                config.spoiler ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  config.spoiler ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
