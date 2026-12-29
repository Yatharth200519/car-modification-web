import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAudio } from '../../contexts/AudioContext.jsx';
import { PaintPanel } from '../customizer/PaintPanel.jsx';
import { WheelPanel } from '../customizer/WheelPanel.jsx';
import { SuspensionPanel } from '../customizer/SuspensionPanel.jsx';
import { LightingPanel } from '../customizer/LightingPanel.jsx';
import { InteriorPanel } from '../customizer/InteriorPanel.jsx';
import { PerformancePanel } from '../customizer/PerformancePanel.jsx';
import {
  Palette,
  CircleDot,
  Sliders,
  Lightbulb,
  Armchair,
  Flame,
  RotateCcw,
  Eye,
  Camera
} from 'lucide-react';

export function DesktopDock() {
  const { t } = useTranslation();
  const {
    activeTab,
    setActiveTab,
    resetToStock,
    cameraPreset,
    setCameraPreset,
    viewMode,
    setViewMode,
    headlightsOn,
    setHeadlightsOn
  } = useCustomizer();

  const { playPartSnap } = useAudio();

  const tabs = [
    { id: 'paint', label: t('paintTab'), icon: Palette },
    { id: 'wheels', label: t('wheelsTab'), icon: CircleDot },
    { id: 'suspension', label: t('suspensionTab'), icon: Sliders },
    { id: 'lights', label: t('lightsTab'), icon: Lightbulb },
    { id: 'interior', label: t('interiorTab'), icon: Armchair },
    { id: 'exhaust', label: 'Performance', icon: Flame }
  ];

  const cameraAngles = [
    { id: 1, label: 'Front 3/4', shortcut: '1' },
    { id: 2, label: 'Profile', shortcut: '2' },
    { id: 3, label: 'Wheel', shortcut: '3' },
    { id: 4, label: 'Rear 3/4', shortcut: '4' },
    { id: 5, label: 'Blueprint', shortcut: '5' }
  ];

  return (
    <div className="hidden lg:flex flex-col justify-between absolute top-20 bottom-6 left-6 z-20 pointer-events-none select-none w-96">
      {/* Main Floating Glassmorphic Customizer Card */}
      <div className="glass-card rounded-3xl p-5 border border-white/10 shadow-2xl flex flex-col flex-1 max-h-[calc(100vh-170px)] pointer-events-auto overflow-hidden">
        {/* Customization Category Tabs */}
        <div className="grid grid-cols-6 gap-1 p-1 rounded-2xl bg-carbon-900/80 border border-white/5 mb-4">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playPartSnap();
                  setActiveTab(tab.id);
                }}
                className={`py-2 flex flex-col items-center justify-center rounded-xl transition-all ${
                  isActive
                    ? 'bg-tuner-neon text-carbon-950 font-bold shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
                title={tab.label}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[9px] truncate max-w-[48px]">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels (Scrollable) */}
        <div className="flex-1 overflow-y-auto pr-1">
          {activeTab === 'paint' && <PaintPanel />}
          {activeTab === 'wheels' && <WheelPanel />}
          {activeTab === 'suspension' && <SuspensionPanel />}
          {activeTab === 'lights' && <LightingPanel />}
          {activeTab === 'interior' && <InteriorPanel />}
          {activeTab === 'exhaust' && <PerformancePanel />}
        </div>

        {/* Reset Stock Button */}
        <div className="pt-3 border-t border-white/10 mt-3 flex items-center justify-between">
          <button
            onClick={() => {
              playPartSnap();
              resetToStock();
            }}
            className="text-xs font-semibold text-slate-400 hover:text-rose-400 flex items-center space-x-1.5 rtl:space-x-reverse transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('resetCar')}</span>
          </button>
          <div className="text-[10px] text-slate-500 font-mono">
            Key Shortcuts: [R] Reset • [L] Lights • [1-5] Angles
          </div>
        </div>
      </div>

      {/* Floating Bottom Quick-Action Camera Dock */}
      <div className="glass-card mt-3 p-2 rounded-2xl border border-white/10 shadow-xl flex items-center justify-between pointer-events-auto">
        <div className="flex items-center space-x-1 rtl:space-x-reverse">
          {cameraAngles.map(ang => (
            <button
              key={ang.id}
              onClick={() => {
                playPartSnap();
                setCameraPreset(ang.id);
                if (viewMode === 'interior') setViewMode('exterior');
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                cameraPreset === ang.id && viewMode === 'exterior'
                  ? 'bg-tuner-neon text-carbon-950'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title={`Camera Angle ${ang.id} (${ang.label})`}
            >
              <span>{ang.label}</span>
              <span className="ml-1 text-[9px] opacity-60">[{ang.shortcut}]</span>
            </button>
          ))}
        </div>

        {/* Interior Toggle Pill */}
        <button
          onClick={() => {
            playPartSnap();
            setViewMode(viewMode === 'interior' ? 'exterior' : 'interior');
          }}
          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 rtl:space-x-reverse ${
            viewMode === 'interior'
              ? 'bg-tuner-neon text-carbon-950'
              : 'text-slate-300 hover:bg-white/5'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Cabin</span>
        </button>
      </div>
    </div>
  );
}
