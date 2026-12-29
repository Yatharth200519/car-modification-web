import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { Sliders, Sun, ShieldAlert } from 'lucide-react';

export function SuspensionPanel() {
  const { t } = useTranslation();
  const { config, updateConfig, currentCarId } = useCustomizer();
  const { playPartSnap } = useAudio();

  const suspensions = [
    { id: 'stock', name: 'OEM Factory Setup', delta: '±0 mm', desc: 'Standard Indian Road Clearance' },
    { id: 'lowering-springs', name: 'Progressive Springs', delta: '-35 mm', desc: 'Aggressive Cornering Stance' },
    { id: 'track-coilovers', name: 'Bilstein Coilovers', delta: '-50 mm', desc: 'Slammed Track Demeanor' },
    { id: 'offroad-lift', name: 'Ironman 4x4 Lift Kit', delta: '+50 mm', desc: 'Monsoon Floods & Rocky Trails' },
    { id: 'air-suspension', name: 'Digital Air Ride', delta: 'Dynamic', desc: 'Adjustable Remote Bags' }
  ];

  const isTintIllegal = config.windowTintVlt < 50;
  const isTintCaution = config.windowTintVlt >= 50 && config.windowTintVlt < 70;

  return (
    <div className="space-y-4">
      {/* Suspension Setup */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          Ride Height & Stance
        </label>
        <div className="space-y-2">
          {suspensions.map(s => (
            <button
              key={s.id}
              onClick={() => {
                playPartSnap();
                updateConfig('suspension', s.id);
              }}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left rtl:text-right transition-all ${
                config.suspension === s.id
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div>
                <div className="text-xs font-bold">{s.name}</div>
                <div className="text-[10px] opacity-75">{s.desc}</div>
              </div>
              <span className="text-xs font-mono font-bold text-tuner-neon shrink-0">
                {s.delta}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Window Tint VLT% */}
      <div className="pt-2 border-t border-white/10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-1.5 rtl:space-x-reverse">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Glass Tint VLT Transparency
            </label>
          </div>
          <span className="text-xs font-mono font-bold text-tuner-neon">{config.windowTintVlt}% VLT</span>
        </div>
        <input
          type="range"
          min={5}
          max={90}
          step={5}
          value={config.windowTintVlt}
          onChange={(e) => {
            playPartSnap();
            updateConfig('windowTintVlt', parseInt(e.target.value, 10));
          }}
          className="w-full accent-tuner-neon cursor-pointer h-1.5 bg-carbon-900 rounded-lg"
        />
        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>5% Limo (Illegal)</span>
          <span>50% Sides</span>
          <span>70%+ Legal OEM</span>
        </div>

        {/* Real-time RTO Tint Notice */}
        {isTintIllegal ? (
          <div className="mt-2.5 p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] flex items-start space-x-2 rtl:space-x-reverse">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Supreme Court RTO Alert: </span>
              {config.windowTintVlt}% VLT is strictly illegal on Indian public roads. Traffic police fine ₹1,000 - ₹2,000 + film tear-off under Section 177 MV Act.
            </div>
          </div>
        ) : isTintCaution ? (
          <div className="mt-2.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] flex items-start space-x-2 rtl:space-x-reverse">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Caution: </span>
              {config.windowTintVlt}% is permissible for side windows only if OEM factory tinted glass, not aftermarket dark adhesive film.
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
