import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { Lightbulb, Moon, Sparkles, Flame, ShieldAlert } from 'lucide-react';

const NEON_COLORS = [
  { name: 'Cyber Cyan', hex: '#00F0FF' },
  { name: 'Neon Crimson', hex: '#FF2A54' },
  { name: 'Hyper Lime', hex: '#39FF14' },
  { name: 'Electric Purple', hex: '#9D00FF' },
  { name: 'Solar Amber', hex: '#FFB800' },
  { name: 'Pure White', hex: '#FFFFFF' }
];

const ENVIRONMENTS = [
  { id: 'mumbai-night', name: 'Mumbai Monsoon Night', desc: 'Rainy Gloss Reflections' },
  { id: 'studio-dark', name: 'Obsidian Studio', desc: 'Luxury Carbon Bay' },
  { id: 'goa-sunset', name: 'Goa Coastal Sunset', desc: 'Warm Golden Hour' },
  { id: 'ladakh-day', name: 'Ladakh High-Pass', desc: 'Crisp Mountain Sun' }
];

export function LightingPanel() {
  const { t } = useTranslation();
  const { config, updateConfig, headlightsOn, setHeadlightsOn, environment, setEnvironment } = useCustomizer();
  const { playPartSnap } = useAudio();

  const handleHeadlightTech = (tech, color) => {
    playPartSnap();
    updateConfig('headlights', tech);
    updateConfig('headlightColor', color);
  };

  return (
    <div className="space-y-4">
      {/* Headlights Master Toggle & Tech */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Headlamp Architecture
          </label>
          <button
            onClick={() => {
              playPartSnap();
              setHeadlightsOn(!headlightsOn);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
              headlightsOn ? 'bg-tuner-neon text-carbon-950' : 'bg-carbon-900 text-slate-400 border border-white/10'
            }`}
          >
            {headlightsOn ? 'BEAM ON' : 'BEAM OFF'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'halogen', color: 'warm', name: 'Halogen Yellow', kelvin: '3200K' },
            { id: 'bi-led', color: 'white', name: 'Bi-LED Matrix', kelvin: '6000K' },
            { id: 'matrix-laser', color: 'blue', name: 'Laser Projector', kelvin: '6500K' },
            { id: 'strobes', color: 'amber', name: 'Rally Strobes', kelvin: 'Track Only' }
          ].map(h => (
            <button
              key={h.id}
              onClick={() => handleHeadlightTech(h.id, h.color)}
              className={`p-2.5 rounded-xl text-left rtl:text-right border transition-all ${
                config.headlights === h.id
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="text-xs font-bold">{h.name}</div>
              <div className="text-[10px] opacity-75">{h.kelvin}</div>
            </button>
          ))}
        </div>

        {config.headlights === 'strobes' && (
          <div className="mt-2 p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] flex items-center space-x-1.5 rtl:space-x-reverse">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Strobe lights are illegal on public Indian roads under CMVR Rule 108.</span>
          </div>
        )}
      </div>

      {/* Smoked Taillights Toggle */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-200">Smoked LED Taillights</div>
          <div className="text-[10px] text-slate-400">Dark tint stealth housing with sequential glow</div>
        </div>
        <button
          onClick={() => {
            playPartSnap();
            updateConfig('smokedTaillights', !config.smokedTaillights);
          }}
          className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
            config.smokedTaillights ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white transition-transform ${
              config.smokedTaillights ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Underbody RGB Neon Kit */}
      <div className="pt-2 border-t border-white/10">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-xs font-semibold text-slate-200">Underbody Neon Glow</div>
            <div className="text-[10px] text-slate-400">360° Ground effect illumination kit</div>
          </div>
          <button
            onClick={() => {
              playPartSnap();
              updateConfig('underbodyNeon', !config.underbodyNeon);
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
              config.underbodyNeon ? 'bg-tuner-neon' : 'bg-carbon-900 border border-white/10'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                config.underbodyNeon ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {config.underbodyNeon && (
          <div className="grid grid-cols-6 gap-2 mt-2">
            {NEON_COLORS.map(c => (
              <button
                key={c.hex}
                onClick={() => {
                  playPartSnap();
                  updateConfig('neonColor', c.hex);
                }}
                className={`flex flex-col items-center p-1 rounded-xl border transition-all ${
                  config.neonColor.toLowerCase() === c.hex.toLowerCase()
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

      {/* Environment Lighting Studio Backdrop */}
      <div className="pt-2 border-t border-white/10">
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          3D Showroom Atmosphere
        </label>
        <div className="grid grid-cols-2 gap-2">
          {ENVIRONMENTS.map(env => (
            <button
              key={env.id}
              onClick={() => {
                playPartSnap();
                setEnvironment(env.id);
              }}
              className={`p-2 rounded-xl text-left rtl:text-right border transition-all ${
                environment === env.id
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="text-xs font-bold">{env.name}</div>
              <div className="text-[10px] opacity-75">{env.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
