import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { CircleDot, Disc, AlertTriangle, ShieldCheck, Mountain, Compass, Gauge } from 'lucide-react';

export function WheelPanel() {
  const { t } = useTranslation();
  const { config, updateConfig, currentCarId } = useCustomizer();
  const { playPartSnap } = useAudio();

  const tyreTypes = [
    {
      id: 'offroad',
      name: 'Off-Road A/T',
      desc: 'Mud & All-Terrain Lug',
      badge: '+60mm Stance',
      icon: Mountain
    },
    {
      id: 'highway',
      name: 'Highway H/T',
      desc: 'Performance Street Grooved',
      badge: '-40mm Track',
      icon: Gauge
    },
    {
      id: 'normal',
      name: 'Normal Stock',
      desc: 'OEM Factory All-Season',
      badge: 'Factory Spec',
      icon: Disc
    }
  ];

  const wheelStyles = [
    { id: 'stock', name: 'OEM 5-Spoke', desc: 'Factory Diamond-Cut Star' },
    { id: 'beadlock', name: 'Off-Road Beadlock', desc: 'Heavy-Duty 4x4 Bolt Ring' },
    { id: 'vossen', name: 'Deep-Dish Vossen', desc: 'Directional 10-Spoke Concave' },
    { id: 'turbine', name: 'Aero Turbine', desc: '15-Blade Jet Fan Design' }
  ];

  const alloyColors = [
    { id: 'black', name: 'Gloss Black', hex: '#111317' },
    { id: 'silver', name: 'Machined Silver', hex: '#D8DEE9' },
    { id: 'bronze', name: 'Rally Bronze', hex: '#92582C' },
    { id: 'gunmetal', name: 'Gunmetal', hex: '#4B5563' },
    { id: 'gold', name: 'Championship Gold', hex: '#D4AF37' },
    { id: 'crimson', name: 'Crimson Lip', hex: '#B91C1C' }
  ];

  const alloyFinishes = [
    { id: 'gloss', name: 'Gloss', desc: 'Mirror Deep Lustre' },
    { id: 'matte', name: 'Matte', desc: 'Zero Glare Stealth' },
    { id: 'chrome', name: 'Chrome', desc: 'Ultra-Reflective Polish' },
    { id: 'satin', name: 'Satin', desc: 'Brushed Diamond-Cut' }
  ];

  const caliperColors = [
    { id: 'stock', name: 'Stock Gunmetal', hex: '#4A4E53' },
    { id: 'red', name: 'Brembo Red', hex: '#FF1E27' },
    { id: 'yellow', name: 'Acid Yellow', hex: '#FFD700' },
    { id: 'neon', name: 'Hyper Neon', hex: '#39FF14' }
  ];

  const currentTyreType = (config.tyreType || 'offroad').toLowerCase();
  const currentAlloyStyle = (config.alloyStyle || config.wheelStyle || config.rimStyle || 'stock').toLowerCase();
  const currentAlloyColor = (config.alloyColor || config.rimColor || '#D8DEE9').toLowerCase();
  const currentAlloyFinish = (config.alloyFinish || config.rimFinish || 'gloss').toLowerCase();
  const currentWheelSize = Number(config.wheelSize || config.wheelSizeInch || config.rimInches || 18);

  // Ground clearance & terrain scraper calculation
  const stockClearance =
    currentCarId === 'thar-4x4'
      ? 226
      : currentCarId === 'tata-nexon'
      ? 208
      : currentCarId === 'swift-sport'
      ? 163
      : 170;
  const suspensionDrop =
    config.suspension === 'lowering-springs'
      ? -35
      : config.suspension === 'track-coilovers'
      ? -50
      : config.suspension === 'offroad-lift'
      ? 50
      : 0;
  const tyreDelta = currentTyreType.includes('off') ? 25 : currentTyreType.includes('high') ? -15 : 0;
  const wheelDelta = (config.wheelSizeInch - 17) * 2.5;
  const netClearance = Math.round(stockClearance + suspensionDrop + tyreDelta + wheelDelta);

  const isScrapeRisk = netClearance < 145;

  return (
    <div className="space-y-4">
      {/* Real-Time 3-Mode Tyre Type Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Tyre Type & Compound (Real-Time 3D)
          </label>
          <span className="text-[10px] font-mono text-tuner-neon font-bold uppercase tracking-wider">
            {currentTyreType.includes('high')
              ? 'Highway H/T'
              : currentTyreType.includes('normal')
              ? 'Normal Stock'
              : 'Off-Road A/T'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {tyreTypes.map((t) => {
            const Icon = t.icon;
            const isSelected =
              currentTyreType === t.id ||
              (t.id === 'offroad' && currentTyreType.includes('off')) ||
              (t.id === 'highway' && currentTyreType.includes('high')) ||
              (t.id === 'normal' && (currentTyreType.includes('normal') || currentTyreType.includes('stock')));

            return (
              <button
                key={t.id}
                onClick={() => {
                  playPartSnap();
                  updateConfig('tyreType', t.id);
                }}
                className={`p-2.5 rounded-xl text-left rtl:text-right border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-tuner-neon/15 border-tuner-neon text-white shadow-lg shadow-tuner-neon/10'
                    : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-tuner-neon' : 'text-slate-500'}`} />
                    <span className="text-[9px] font-mono font-bold text-tuner-neon">{t.badge}</span>
                  </div>
                  <div className="text-xs font-bold">{t.name}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{t.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Alloy Rim Style Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          Alloy Wheel Design
        </label>
        <div className="grid grid-cols-2 gap-2">
          {wheelStyles.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                playPartSnap();
                updateConfig('wheelStyle', w.id);
                updateConfig('alloyStyle', w.id);
                updateConfig('rimStyle', w.id);
              }}
              className={`p-2.5 rounded-xl text-left rtl:text-right border transition-all ${
                currentAlloyStyle === w.id ||
                (w.id === 'vossen' && currentAlloyStyle.includes('deep')) ||
                (w.id === 'stock' && currentAlloyStyle.includes('oem'))
                  ? 'bg-tuner-neon/15 border-tuner-neon text-white shadow-lg shadow-tuner-neon/10'
                  : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="text-xs font-bold">{w.name}</div>
              <div className="text-[10px] opacity-75">{w.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Live Alloy Rim Color Swatches */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Alloy Rim Color
          </label>
          <span className="text-[10px] font-mono text-tuner-neon font-bold uppercase tracking-wider">
            {alloyColors.find(c => c.hex.toLowerCase() === currentAlloyColor)?.name || currentAlloyColor}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {alloyColors.map((c) => {
            const isSelected = currentAlloyColor === c.hex.toLowerCase();
            return (
              <button
                key={c.id}
                onClick={() => {
                  playPartSnap();
                  updateConfig('alloyColor', c.hex);
                  updateConfig('rimColor', c.hex);
                }}
                className={`p-2 rounded-xl border flex items-center space-x-2 rtl:space-x-reverse transition-all ${
                  isSelected
                    ? 'border-tuner-neon bg-white/10 text-white shadow-md shadow-tuner-neon/20'
                    : 'border-white/5 bg-carbon-900/60 text-slate-300 hover:border-white/20'
                }`}
              >
                <div
                  className="w-5 h-5 rounded-lg border border-white/30 shrink-0 shadow-sm"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="text-[11px] font-bold truncate">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Alloy Rim Finish Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Alloy Rim Finish
          </label>
          <span className="text-[10px] font-mono text-tuner-neon font-bold uppercase tracking-wider">
            {alloyFinishes.find(f => f.id === currentAlloyFinish)?.name || currentAlloyFinish}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {alloyFinishes.map((f) => {
            const isSelected = currentAlloyFinish === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  playPartSnap();
                  updateConfig('alloyFinish', f.id);
                  updateConfig('rimFinish', f.id);
                }}
                className={`p-2.5 rounded-xl text-left rtl:text-right border transition-all ${
                  isSelected
                    ? 'bg-tuner-neon/15 border-tuner-neon text-white shadow-lg shadow-tuner-neon/10'
                    : 'bg-carbon-900/60 border-white/5 text-slate-400 hover:border-white/20'
                }`}
              >
                <div className="text-xs font-bold">{f.name}</div>
                <div className="text-[10px] opacity-75">{f.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wheel Diameter Slider (15" to 20") */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Wheel Diameter
          </label>
          <span className="text-xs font-mono font-bold text-tuner-neon">{currentWheelSize}" Rims</span>
        </div>
        <input
          type="range"
          min={15}
          max={20}
          step={1}
          value={currentWheelSize}
          onChange={(e) => {
            playPartSnap();
            const val = parseInt(e.target.value, 10);
            updateConfig('wheelSizeInch', val);
            updateConfig('wheelSize', val);
            updateConfig('rimInches', val);
          }}
          className="w-full accent-tuner-neon cursor-pointer h-1.5 bg-carbon-900 rounded-lg"
        />
        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>15" Track</span>
          <span>17" OEM</span>
          <span>18" Sport</span>
          <span>20" Stance</span>
        </div>
      </div>

      {/* Brake Caliper Powdercoat */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
          Brake Caliper Finish
        </label>
        <div className="grid grid-cols-4 gap-2">
          {caliperColors.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                playPartSnap();
                updateConfig('caliperColor', c.id);
              }}
              className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                config.caliperColor === c.id
                  ? 'border-tuner-neon bg-white/5 text-white'
                  : 'border-white/5 text-slate-400 hover:border-white/20'
              }`}
            >
              <div
                className="w-5 h-5 rounded-md mb-1 border border-white/20"
                style={{ backgroundColor: c.hex }}
              />
              <span className="text-[9px] truncate max-w-full">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Indian Road Terrain Fitment Advisor Card */}
      <div
        className={`p-3 rounded-2xl border ${
          isScrapeRisk ? 'bg-rose-500/10 border-rose-500/30' : 'bg-emerald-500/10 border-emerald-500/30'
        }`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center space-x-1.5 rtl:space-x-reverse">
            {isScrapeRisk ? (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            )}
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Terrain Fitment Advisor
            </span>
          </div>
          <span className={`text-xs font-mono font-bold ${isScrapeRisk ? 'text-rose-400' : 'text-emerald-400'}`}>
            {netClearance} mm
          </span>
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          {isScrapeRisk
            ? `Warning: At ${netClearance}mm, low-profile tyres and suspension drop risk scraping underbody on severe unscientific speed breakers (150mm+) in Bengaluru & Mumbai. Drive with diagonal approach.`
            : `Safe Ground Clearance: ${netClearance}mm comfortably clears standard 100mm IRC speed breakers, highway expansion joints, and monsoon potholes.`}
        </p>
      </div>
    </div>
  );
}
export default WheelPanel;
