import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { Palette, Sparkles, ShieldAlert } from 'lucide-react';

const FACTORY_SHADES = [
  { name: 'Rage Red (OEM)', hex: '#B01018' },
  { name: 'Napoli Black', hex: '#111112' },
  { name: 'Everest White', hex: '#F4F5F7' },
  { name: 'Galaxy Grey', hex: '#3B4045' },
  { name: 'Desert Fury', hex: '#C2A374' },
  { name: 'Deep Forest', hex: '#1E3326' },
  { name: 'Creative Ocean', hex: '#1E4A6F' },
  { name: 'Aquamarine', hex: '#2A5D67' }
];

const TUNER_SHADES = [
  { name: 'Acid Hyper Green', hex: '#39FF14' },
  { name: 'Cyber Neon Cyan', hex: '#00F0FF' },
  { name: 'Crimson Flame', hex: '#FF2A54' },
  { name: 'Liquid Gold', hex: '#E5B80B' },
  { name: 'Ultra Violet Metallic', hex: '#7928CA' },
  { name: 'Nardo Stealth Grey', hex: '#5B626A' }
];

export function PaintPanel() {
  const { t } = useTranslation();
  const { config, updateConfig } = useCustomizer();
  const { playPartSnap } = useAudio();

  const handleColorChange = (hex) => {
    playPartSnap();
    updateConfig('paintColor', hex);
    updateConfig('isColorChanged', true);
  };

  const handleFinishChange = (finish) => {
    playPartSnap();
    updateConfig('paintFinish', finish);
  };

  return (
    <div className="space-y-4">
      {/* Finish Type Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          Paint Finish & Protection
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'metallic', label: 'High Metallic', desc: 'Clearcoat Gloss' },
            { id: 'satin', label: 'Liquid Satin', desc: 'PPF Protective' },
            { id: 'matte', label: 'Stealth Matte', desc: 'Full Wrap' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => handleFinishChange(f.id)}
              className={`p-2 rounded-xl text-left rtl:text-right transition-all border ${
                config.paintFinish === f.id
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="text-xs font-bold">{f.label}</div>
              <div className="text-[10px] opacity-75">{f.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Factory Shades Swatches */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Indian Factory Tuner Palette
          </label>
          <span className="text-[11px] font-mono text-slate-300">{config.paintColor}</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {FACTORY_SHADES.map(c => (
            <button
              key={c.hex}
              onClick={() => handleColorChange(c.hex)}
              className={`group flex flex-col items-center p-1.5 rounded-xl border transition-all ${
                config.paintColor.toLowerCase() === c.hex.toLowerCase()
                  ? 'border-tuner-neon bg-white/5'
                  : 'border-white/5 hover:border-white/20'
              }`}
            >
              <div
                className="w-7 h-7 rounded-lg shadow-inner mb-1 border border-white/20"
                style={{ backgroundColor: c.hex }}
              />
              <span className="text-[9px] text-slate-400 truncate max-w-full text-center">
                {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Tuner Palette */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          Aftermarket Showroom Wraps
        </label>
        <div className="grid grid-cols-3 gap-2">
          {TUNER_SHADES.map(c => (
            <button
              key={c.hex}
              onClick={() => handleColorChange(c.hex)}
              className={`flex items-center space-x-2 rtl:space-x-reverse p-1.5 rounded-xl border text-left rtl:text-right transition-all ${
                config.paintColor.toLowerCase() === c.hex.toLowerCase()
                  ? 'border-tuner-neon bg-white/5 text-white'
                  : 'border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div
                className="w-5 h-5 rounded-md shadow-sm border border-white/20 shrink-0"
                style={{ backgroundColor: c.hex }}
              />
              <span className="text-[10px] truncate">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dual Tone Contrast Roof */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-200">Dual-Tone Contrast Roof</div>
          <div className="text-[10px] text-slate-400">Piano Black / Arctic White roof section</div>
        </div>
        <button
          onClick={() => {
            playPartSnap();
            updateConfig('dualToneRoof', !config.dualToneRoof);
          }}
          className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
            config.dualToneRoof ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white transition-transform ${
              config.dualToneRoof ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
