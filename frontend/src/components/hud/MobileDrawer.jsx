import React, { useState } from 'react';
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
  ChevronUp,
  ChevronDown,
  RotateCcw
} from 'lucide-react';

export function MobileDrawer() {
  const { t } = useTranslation();
  const { activeTab, setActiveTab, resetToStock } = useCustomizer();
  const { playPartSnap } = useAudio();
  const [isExpanded, setIsExpanded] = useState(false);

  const tabs = [
    { id: 'paint', label: t('paintTab'), icon: Palette },
    { id: 'wheels', label: t('wheelsTab'), icon: CircleDot },
    { id: 'suspension', label: t('suspensionTab'), icon: Sliders },
    { id: 'lights', label: t('lightsTab'), icon: Lightbulb },
    { id: 'interior', label: t('interiorTab'), icon: Armchair },
    { id: 'exhaust', label: 'Power', icon: Flame }
  ];

  return (
    <div className="lg:hidden absolute bottom-0 left-0 right-0 z-30 pointer-events-none select-none">
      <div className="glass-card rounded-t-3xl border-t border-x border-white/10 shadow-[0_-15px_40px_rgba(0,0,0,0.8)] pointer-events-auto p-4 transition-all duration-300 backdrop-blur-2xl">
        {/* Drag Pill Handle */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-center py-1 -mt-2 mb-2 text-slate-400 hover:text-white"
        >
          <div className="w-10 h-1 rounded-full bg-white/20 mb-1" />
          {isExpanded ? <ChevronDown className="w-4 h-4 ml-1" /> : <ChevronUp className="w-4 h-4 ml-1" />}
        </button>

        {/* Thumb Category Scroller */}
        <div className="flex items-center space-x-1 rtl:space-x-reverse overflow-x-auto pb-2 scrollbar-none">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playPartSnap();
                  setActiveTab(tab.id);
                  setIsExpanded(true);
                }}
                className={`flex-1 min-w-[62px] py-2 px-1 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold transition-all shrink-0 ${
                  isActive
                    ? 'bg-tuner-neon text-carbon-950 shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                    : 'bg-carbon-900/60 text-slate-400 border border-white/5'
                }`}
              >
                <Icon className="w-4 h-4 mb-1" />
                <span className="truncate max-w-[56px]">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Expandable Customizer Content */}
        {isExpanded && (
          <div className="mt-3 max-h-64 overflow-y-auto pr-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
            {activeTab === 'paint' && <PaintPanel />}
            {activeTab === 'wheels' && <WheelPanel />}
            {activeTab === 'suspension' && <SuspensionPanel />}
            {activeTab === 'lights' && <LightingPanel />}
            {activeTab === 'interior' && <InteriorPanel />}
            {activeTab === 'exhaust' && <PerformancePanel />}

            <div className="pt-3 mt-3 border-t border-white/10 flex justify-between items-center">
              <button
                onClick={() => {
                  playPartSnap();
                  resetToStock();
                }}
                className="text-xs font-semibold text-slate-400 flex items-center space-x-1 rtl:space-x-reverse"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('resetCar')}</span>
              </button>
              <button
                onClick={() => setIsExpanded(false)}
                className="text-xs font-bold text-tuner-neon"
              >
                Minimize
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
