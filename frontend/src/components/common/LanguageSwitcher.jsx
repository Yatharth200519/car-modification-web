import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check, ChevronDown, Search } from 'lucide-react';
import { LANGUAGES_CONFIG } from '../../i18n/languages.js';
import { useAudio } from '../../contexts/AudioContext.jsx';

export function LanguageSwitcher({ compact = false }) {
  const { i18n } = useTranslation();
  const { playPartSnap } = useAudio();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  const currentLang = LANGUAGES_CONFIG.find(l => l.code === i18n.language) || LANGUAGES_CONFIG[0];

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLang = (code) => {
    playPartSnap();
    i18n.changeLanguage(code);
    setIsOpen(false);
    setSearchQuery('');
  };

  const filteredLanguages = LANGUAGES_CONFIG.filter(l =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.native.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.script.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative inline-block text-left z-50" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(prev => !prev)}
        type="button"
        className="flex items-center space-x-2 rtl:space-x-reverse px-3 py-1.5 rounded-full glass-card glass-card-hover text-xs font-medium text-slate-200 border border-white/10 hover:border-tuner-neon/40 shadow-lg backdrop-blur-xl"
        title="Change Indian Regional Language"
      >
        <Globe className="w-3.5 h-3.5 text-tuner-neon animate-pulse-slow" />
        <span className="font-semibold">{currentLang.native}</span>
        {!compact && <span className="text-slate-400">({currentLang.name})</span>}
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-72 max-h-80 rounded-2xl glass-card border border-white/10 shadow-2xl p-2 z-50 overflow-hidden flex flex-col backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
          {/* Quick Search */}
          <div className="relative mb-2 px-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 rtl:left-auto rtl:right-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search 22 Indian languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-carbon-900/80 text-xs rounded-xl pl-8 pr-3 rtl:pl-3 rtl:pr-8 py-2 text-slate-200 border border-white/10 focus:outline-none focus:border-tuner-neon"
              autoFocus
            />
          </div>

          {/* Languages Scroll List */}
          <div className="overflow-y-auto max-h-60 space-y-0.5 pr-1">
            {filteredLanguages.map((lang) => {
              const isSelected = i18n.language === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelectLang(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left rtl:text-right text-xs transition-colors ${
                    isSelected
                      ? 'bg-tuner-neon/15 text-tuner-neon font-semibold'
                      : 'hover:bg-white/5 text-slate-300'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-slate-100 font-medium text-xs">
                      {lang.native}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {lang.name} • {lang.script} {lang.rtl ? '(RTL)' : ''}
                    </span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-tuner-neon shrink-0" />}
                </button>
              );
            })}
            {filteredLanguages.length === 0 && (
              <div className="text-center py-4 text-xs text-slate-500">
                No matching Indian language found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
