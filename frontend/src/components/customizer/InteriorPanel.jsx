import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { Armchair, Sparkles, Eye, RotateCcw } from 'lucide-react';

const AMBIENT_LEDS = [
  { name: 'Cyan Pulse', hex: '#00F0FF' },
  { name: 'Tuscan Amber', hex: '#FFB800' },
  { name: 'Crimson Glow', hex: '#FF2A54' },
  { name: 'Electric Purple', hex: '#9D00FF' },
  { name: 'Emerald Ice', hex: '#10B981' },
  { name: 'Pure White', hex: '#FFFFFF' }
];

export function InteriorPanel() {
  const { t } = useTranslation();
  const { config, updateConfig, viewMode, setViewMode } = useCustomizer();
  const { playPartSnap } = useAudio();

  const upholsteries = [
    {
      id: 'tanNappa',
      name: 'Saddle Tan Nappa',
      desc: 'Quilted Indian Luxury Leatherette',
      color: '#9E6938'
    },
    {
      id: 'alcantaraSport',
      name: 'Alcantara Sport Suede',
      desc: 'Charcoal Black with Red Stitch',
      color: '#1C1D21'
    },
    {
      id: 'ivoryExecutive',
      name: 'Ivory Executive Nappa',
      desc: 'Perforated Pearl Cream Finish',
      color: '#EAEAEA'
    },
    {
      id: 'stock',
      name: 'OEM Factory Fabric',
      desc: 'Stock Durable Woven Mesh',
      color: '#282C34'
    }
  ];

  return (
    <div className="space-y-4">
      {/* 3D Interior Cabin Camera Transition Button */}
      <button
        onClick={() => {
          playPartSnap();
          setViewMode(viewMode === 'interior' ? 'exterior' : 'interior');
        }}
        className={`w-full py-3 px-4 rounded-2xl font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center space-x-2 rtl:space-x-reverse ${
          viewMode === 'interior'
            ? 'bg-tuner-neon text-carbon-950 shadow-[0_0_20px_rgba(0,240,255,0.4)]'
            : 'bg-gradient-to-r from-carbon-900 via-carbon-800 to-carbon-900 border border-tuner-neon/40 text-tuner-neon hover:border-tuner-neon'
        }`}
      >
        <Eye className="w-4 h-4" />
        <span>{viewMode === 'interior' ? t('exteriorView') : t('interiorView')}</span>
      </button>

      {/* Upholstery Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          Dual-Tone Seat Upholstery
        </label>
        <div className="space-y-2">
          {upholsteries.map(u => (
            <button
              key={u.id}
              onClick={() => {
                playPartSnap();
                updateConfig('upholstery', u.id);
              }}
              className={`w-full flex items-center space-x-3 rtl:space-x-reverse p-2.5 rounded-xl border text-left rtl:text-right transition-all ${
                config.upholstery === u.id
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div
                className="w-7 h-7 rounded-lg border border-white/20 shrink-0"
                style={{ backgroundColor: u.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate">{u.name}</div>
                <div className="text-[10px] opacity-75 truncate">{u.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fiber-Optic Ambient Lighting */}
      <div className="pt-2 border-t border-white/10">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-xs font-semibold text-slate-200">64-Color Ambient Strip</div>
            <div className="text-[10px] text-slate-400">Integrated dashboard & door card fiber optics</div>
          </div>
          <button
            onClick={() => {
              playPartSnap();
              updateConfig('ambientLighting', !config.ambientLighting);
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
              config.ambientLighting ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                config.ambientLighting ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {config.ambientLighting && (
          <div className="grid grid-cols-6 gap-2 mt-2">
            {AMBIENT_LEDS.map(c => (
              <button
                key={c.hex}
                onClick={() => {
                  playPartSnap();
                  updateConfig('ambientColor', c.hex);
                }}
                className={`flex flex-col items-center p-1 rounded-xl border transition-all ${
                  config.ambientColor.toLowerCase() === c.hex.toLowerCase()
                    ? 'border-tuner-neon bg-white/10'
                    : 'border-white/5 hover:border-white/20'
                }`}
                title={c.name}
              >
                <div
                  className="w-5 h-5 rounded-md shadow-[0_0_8px_currentColor]"
                  style={{ backgroundColor: c.hex, color: c.hex }}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
