import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { LanguageSwitcher } from '../common/LanguageSwitcher.jsx';
import {
  Flame,
  Volume2,
  VolumeX,
  Camera,
  Layers,
  Columns,
  ShieldCheck,
  IndianRupee,
  Save,
  Warehouse,
  Shield,
  LogOut,
  Bell,
  Sun,
  UploadCloud
} from 'lucide-react';

export function TopNavbar() {
  const { t } = useTranslation();
  const {
    currentCarId,
    selectCar,
    isExploded,
    setIsExploded,
    isComparisonMode,
    setIsComparisonMode,
    isCinematicReel,
    setIsCinematicReel,
    setIsRtoModalOpen,
    setIsEmiModalOpen,
    setIsSaveModalOpen,
    setIsGarageDrawerOpen,
    setIsPrivacyModalOpen,
    setIsGlbImportModalOpen,
    loadCustomGlbFile,
    customGlbName,
    clearCustomGlb,
    config,
    triggerExhaustRev,
    isRevving
  } = useCustomizer();

  const { user, isGuest, logout } = useAuth();
  const { isMuted, toggleMute, playHornSound, playRevSound, playPartSnap } = useAudio();

  const cars = [
    { id: 'thar-4x4', name: 'Thar 4x4', badge: 'Off-Road' },
    { id: 'tata-nexon', name: 'Nexon Tech', badge: '5-Star' },
    { id: 'swift-sport', name: 'Swift RS', badge: 'Pocket Rocket' },
    { id: 'verna-turbo', name: 'Verna Turbo', badge: 'Fastback' }
  ];

  return (
    <header className="absolute top-0 left-0 right-0 z-30 p-2 sm:p-4 flex items-center justify-between pointer-events-none select-none">
      {/* Left: Brand & Car Selector Pill Bar */}
      <div className="flex items-center space-x-2 sm:space-x-3 rtl:space-x-reverse pointer-events-auto">
        <div className="glass-card px-3 py-2 rounded-2xl flex items-center space-x-2.5 rtl:space-x-reverse shadow-xl">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-tuner-neon to-cyan-400 flex items-center justify-center font-black text-carbon-950 text-xs shadow-md shadow-tuner-neon/30">
            🇮🇳
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-black tracking-widest text-white uppercase">
              {t('appTitle')}
            </div>
            <div className="text-[9px] text-tuner-neon font-semibold tracking-wider">
              STUDIO EDITION
            </div>
          </div>
        </div>

        {/* Car Model Selector Switchers */}
        <div className="glass-card p-1 rounded-2xl flex items-center space-x-1 rtl:space-x-reverse shadow-xl overflow-x-auto max-w-[280px] sm:max-w-none">
          {cars.map(c => (
            <button
              key={c.id}
              onClick={() => {
                playPartSnap();
                selectCar(c.id);
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 rtl:space-x-reverse ${
                currentCarId === c.id
                  ? 'bg-tuner-neon text-carbon-950 shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{c.name}</span>
              <span className={`text-[8px] px-1 py-0.2 rounded-full hidden md:inline ${
                currentCarId === c.id ? 'bg-carbon-950/20 text-carbon-950' : 'bg-white/10 text-slate-400'
              }`}>
                {c.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Studio Action Bar */}
      <div className="flex items-center space-x-1.5 sm:space-x-2 rtl:space-x-reverse pointer-events-auto">
        {/* 360 Reel Mode */}
        <button
          onClick={() => {
            playPartSnap();
            setIsCinematicReel(!isCinematicReel);
          }}
          className={`p-2 rounded-xl glass-card transition-all ${
            isCinematicReel ? 'bg-tuner-neon text-carbon-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]' : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
          title="360° Cinematic Showroom Reel"
        >
          <Camera className="w-4 h-4" />
        </button>

        {/* Blueprint Exploded View */}
        <button
          onClick={() => {
            playPartSnap();
            setIsExploded(!isExploded);
          }}
          className={`p-2 rounded-xl glass-card transition-all ${
            isExploded ? 'bg-tuner-neon text-carbon-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]' : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
          title="Blueprint / Exploded View"
        >
          <Layers className="w-4 h-4" />
        </button>

        {/* Before / After Split Comparison Mode */}
        <button
          onClick={() => {
            playPartSnap();
            setIsComparisonMode(!isComparisonMode);
          }}
          className={`p-2 rounded-xl glass-card transition-all ${
            isComparisonMode ? 'bg-tuner-neon text-carbon-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]' : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
          title="Stock vs Modified Comparison"
        >
          <Columns className="w-4 h-4" />
        </button>

        {/* Engine Rev Sound */}
        <button
          onClick={() => {
            triggerExhaustRev();
            playRevSound(config?.exhaust);
          }}
          disabled={isRevving}
          className={`p-2 rounded-xl glass-card transition-all ${
            isRevving
              ? 'text-orange-400 bg-orange-500/20 shadow-[0_0_12px_rgba(249,115,22,0.5)] animate-pulse'
              : 'text-amber-400 hover:text-amber-300 hover:bg-amber-500/10'
          }`}
          title="Synthesize Engine Rev"
        >
          <Flame className={`w-4 h-4 ${isRevving ? 'animate-bounce' : ''}`} />
        </button>

        {/* Indian Dual-Tone Horn */}
        <button
          onClick={() => playHornSound()}
          className="p-2 rounded-xl glass-card text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-all hidden sm:flex"
          title="Sound Indian Dual-Tone Horn"
        >
          <Bell className="w-4 h-4" />
        </button>

        {/* Sound Mute Toggle */}
        <button
          onClick={toggleMute}
          className="p-2 rounded-xl glass-card text-slate-300 hover:text-white transition-all hidden sm:flex"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>

        {/* RTO Compliance Modal Trigger */}
        <button
          onClick={() => {
            playPartSnap();
            setIsRtoModalOpen(true);
          }}
          className="p-2 rounded-xl glass-card text-emerald-400 hover:bg-emerald-500/10 transition-all flex items-center space-x-1.5 rtl:space-x-reverse"
          title="RTO Motor Vehicles Act Compliance"
        >
          <ShieldCheck className="w-4 h-4" />
          <span className="text-xs font-bold hidden md:inline">RTO Check</span>
        </button>

        {/* Live INR BOM & EMI Calculator */}
        <button
          onClick={() => {
            playPartSnap();
            setIsEmiModalOpen(true);
          }}
          className="p-2 rounded-xl glass-card text-tuner-neon hover:bg-tuner-neon/10 transition-all flex items-center space-x-1 rtl:space-x-reverse"
          title="INR Price BOM & EMI Calculator"
        >
          <IndianRupee className="w-4 h-4" />
          <span className="text-xs font-bold hidden md:inline">BOM & EMI</span>
        </button>

        {/* Primary Load Custom 3D Model (.OBJ / .GLB) Button */}
        <label
          htmlFor="direct-glb-input"
          className="p-2 px-3 rounded-xl glass-card text-tuner-neon hover:bg-tuner-neon/15 border border-tuner-neon/40 transition-all flex items-center space-x-1.5 rtl:space-x-reverse cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.2)]"
          title="Pick any downloaded .obj, .glb, or .gltf car file from computer or phone"
        >
          <UploadCloud className="w-4 h-4 text-tuner-neon shrink-0" />
          <span className="text-xs font-bold text-white whitespace-nowrap">
            {customGlbName ? `Custom: ${customGlbName.slice(0, 14)}...` : 'Load 3D Model (.OBJ / .GLB)'}
          </span>
          <input
            type="file"
            id="direct-glb-input"
            accept=".glb,.gltf,.obj"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                playPartSnap();
                loadCustomGlbFile(e.target.files[0]);
              }
            }}
          />
        </label>
        {customGlbName && (
          <button
            onClick={() => {
              playPartSnap();
              clearCustomGlb();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 text-xs font-mono"
            title="Reset to default procedural car"
          >
            ✕
          </button>
        )}

        {/* Save to Garage */}
        <button
          onClick={() => {
            playPartSnap();
            setIsSaveModalOpen(true);
          }}
          className="p-2 rounded-xl glass-card text-slate-200 hover:text-white hover:bg-white/5 transition-all hidden sm:flex items-center space-x-1 rtl:space-x-reverse"
          title="Save Build to Garage"
        >
          <Save className="w-4 h-4" />
          <span className="text-xs font-bold hidden lg:inline">Save</span>
        </button>

        {/* My Garage Drawer */}
        <button
          onClick={() => {
            playPartSnap();
            setIsGarageDrawerOpen(true);
          }}
          className="p-2 rounded-xl glass-card text-slate-200 hover:text-white hover:bg-white/5 transition-all"
          title="Open My Cloud Garage"
        >
          <Warehouse className="w-4 h-4 text-tuner-amber" />
        </button>

        {/* Language Switcher */}
        <LanguageSwitcher compact={true} />

        {/* Privacy & Safety */}
        <button
          onClick={() => setIsPrivacyModalOpen(true)}
          className="p-2 rounded-xl glass-card text-slate-400 hover:text-slate-200 hidden xl:flex"
          title="Security & Privacy Policy"
        >
          <Shield className="w-4 h-4" />
        </button>

        {/* Sign Out */}
        <button
          onClick={() => logout()}
          className="p-2 rounded-xl glass-card text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
          title="Sign Out of Garage"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
