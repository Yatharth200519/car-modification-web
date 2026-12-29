import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { carsApi, buildsApi } from '../services/api.js';

const CustomizerContext = createContext(null);

const DEFAULT_CONFIGS = {
  'thar-4x4': {
    paintColor: '#B01018', // Authentic Rage Red (matching user reference photo)
    paintFinish: 'metallic',
    paintFlake: true,
    dualToneRoof: true,
    roofColor: '#1E2022', // Matte Charcoal Hard-top Canopy
    wheelStyle: 'stock', // 5-Split-Spoke Machined Star Alloys
    alloyStyle: 'stock',
    rimStyle: 'stock',
    wheelSizeInch: 18,
    wheelSize: 18,
    rimInches: 18,
    alloyColor: '#D8DEE9',
    rimColor: '#D8DEE9',
    alloyFinish: 'gloss',
    rimFinish: 'gloss',
    tyreType: 'offroad',
    caliperColor: 'red',
    suspension: 'stock', // OEM 226mm ground clearance
    windowTintVlt: 70,
    headlights: 'bi-led',
    headlightColor: 'white',
    smokedTaillights: false,
    underbodyNeon: false,
    neonColor: '#00F0FF',
    upholstery: 'tanNappa',
    ambientLighting: true,
    ambientColor: '#FFB800',
    exhaust: 'stock',
    bullbar: false,
    spoiler: false,
    roofRack: false,
    isColorChanged: false
  },
  'tata-nexon': {
    paintColor: '#1E4A6F', // Creative Ocean Blue
    paintFinish: 'metallic',
    paintFlake: true,
    dualToneRoof: true,
    roofColor: '#F9FAFC',
    wheelStyle: 'vossen',
    alloyStyle: 'vossen',
    rimStyle: 'vossen',
    wheelSizeInch: 18,
    wheelSize: 18,
    rimInches: 18,
    alloyColor: '#D8DEE9',
    rimColor: '#D8DEE9',
    alloyFinish: 'gloss',
    rimFinish: 'gloss',
    tyreType: 'normal',
    caliperColor: 'yellow',
    suspension: 'stock',
    windowTintVlt: 70,
    headlights: 'bi-led',
    headlightColor: 'white',
    smokedTaillights: true,
    underbodyNeon: true,
    neonColor: '#00F0FF',
    upholstery: 'alcantaraSport',
    ambientLighting: true,
    ambientColor: '#00F0FF',
    exhaust: 'sport-catback',
    bullbar: false,
    spoiler: true,
    roofRack: false,
    isColorChanged: false
  },
  'swift-sport': {
    paintColor: '#BD1521', // Sizzling Red
    paintFinish: 'metallic',
    paintFlake: true,
    dualToneRoof: true,
    roofColor: '#0F1115',
    wheelStyle: 'vossen',
    alloyStyle: 'vossen',
    rimStyle: 'vossen',
    wheelSizeInch: 17,
    wheelSize: 17,
    rimInches: 17,
    alloyColor: '#D8DEE9',
    rimColor: '#D8DEE9',
    alloyFinish: 'gloss',
    rimFinish: 'gloss',
    tyreType: 'highway',
    caliperColor: 'red',
    suspension: 'lowering-springs',
    windowTintVlt: 50,
    headlights: 'bi-led',
    headlightColor: 'white',
    smokedTaillights: true,
    underbodyNeon: true,
    neonColor: '#FF2A54',
    upholstery: 'alcantaraSport',
    ambientLighting: true,
    ambientColor: '#FF2A54',
    exhaust: 'valvetronic',
    bullbar: false,
    spoiler: true,
    roofRack: false,
    isColorChanged: false
  },
  'verna-turbo': {
    paintColor: '#0A0A0C', // Abyss Black
    paintFinish: 'satin',
    paintFlake: false,
    dualToneRoof: false,
    roofColor: '#0A0A0C',
    wheelStyle: 'turbine',
    alloyStyle: 'turbine',
    rimStyle: 'turbine',
    wheelSizeInch: 18,
    wheelSize: 18,
    rimInches: 18,
    alloyColor: '#111317',
    rimColor: '#111317',
    alloyFinish: 'gloss',
    rimFinish: 'gloss',
    tyreType: 'highway',
    caliperColor: 'neon',
    suspension: 'lowering-springs',
    windowTintVlt: 70,
    headlights: 'bi-led',
    headlightColor: 'white',
    smokedTaillights: true,
    underbodyNeon: true,
    neonColor: '#9D00FF',
    upholstery: 'ivoryExecutive',
    ambientLighting: true,
    ambientColor: '#9D00FF',
    exhaust: 'sport-catback',
    bullbar: false,
    spoiler: true,
    roofRack: false,
    isColorChanged: false
  }
};

const STOCK_FALLBACKS = {
  'thar-4x4': { paintColor: '#111112', wheelStyle: 'stock', tyreType: 'normal', suspension: 'stock', dualToneRoof: false, bullbar: false, roofRack: false, windowTintVlt: 85 },
  'tata-nexon': { paintColor: '#3B4045', wheelStyle: 'stock', tyreType: 'normal', suspension: 'stock', dualToneRoof: false, spoiler: false, windowTintVlt: 85 },
  'swift-sport': { paintColor: '#F5F5F7', wheelStyle: 'stock', tyreType: 'highway', suspension: 'stock', dualToneRoof: false, spoiler: false, windowTintVlt: 85 },
  'verna-turbo': { paintColor: '#FAFAFA', wheelStyle: 'stock', tyreType: 'highway', suspension: 'stock', dualToneRoof: false, spoiler: false, windowTintVlt: 85 }
};

export function CustomizerProvider({ children }) {
  const [currentCarId, setCurrentCarId] = useState('thar-4x4');
  const [carsCatalog, setCarsCatalog] = useState([]);
  const [config, setConfig] = useState(DEFAULT_CONFIGS['thar-4x4']);

  // Viewport & Studio Modes
  const [viewMode, setViewMode] = useState('exterior'); // 'exterior' | 'interior'
  const [cameraPreset, setCameraPreset] = useState(1); // 1 to 5
  const [isExploded, setIsExploded] = useState(false);
  const [isComparisonMode, setIsComparisonMode] = useState(false);
  const [isCinematicReel, setIsCinematicReel] = useState(false);
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [environment, setEnvironment] = useState('mumbai-night'); // 'studio-dark' | 'mumbai-night' | 'goa-sunset' | 'ladakh-day'
  const [isRevving, setIsRevving] = useState(false);
  const revTimeoutRef = useRef(null);

  const triggerExhaustRev = () => {
    setIsRevving(true);
    if (revTimeoutRef.current) clearTimeout(revTimeoutRef.current);
    revTimeoutRef.current = setTimeout(() => {
      setIsRevving(false);
    }, 1850);
  };

  // Modals
  const [isRtoModalOpen, setIsRtoModalOpen] = useState(false);
  const [isEmiModalOpen, setIsEmiModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isGarageDrawerOpen, setIsGarageDrawerOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isGlbImportModalOpen, setIsGlbImportModalOpen] = useState(false);
  const [customGlbUrl, setCustomGlbUrl] = useState(null);
  const [customGlbName, setCustomGlbName] = useState(null);

  const loadCustomGlbFile = (file) => {
    if (!file) return;
    if (customGlbUrl && customGlbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customGlbUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomGlbUrl(url);
    setCustomGlbName(file.name);
  };

  const clearCustomGlb = () => {
    if (customGlbUrl && customGlbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customGlbUrl);
    }
    setCustomGlbUrl(null);
    setCustomGlbName(null);
  };

  // Active Customizer Tab (mobile / desktop)
  const [activeTab, setActiveTab] = useState('paint'); // 'paint' | 'wheels' | 'suspension' | 'lights' | 'interior' | 'exhaust'

  // Fetch cars catalog on load
  useEffect(() => {
    async function loadCars() {
      try {
        const res = await carsApi.getAll();
        if (res.success && res.cars) {
          setCarsCatalog(res.cars);
        }
      } catch (err) {
        console.warn('API offline or loading fallback:', err);
      }
    }
    loadCars();
  }, []);

  const selectCar = (carId) => {
    setCurrentCarId(carId);
    if (DEFAULT_CONFIGS[carId]) {
      setConfig({ ...DEFAULT_CONFIGS[carId] });
    }
    setIsExploded(false);
    setIsCinematicReel(false);
    setViewMode('exterior');
    setCameraPreset(1);
  };

  const updateConfig = (key, value) => {
    setConfig(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'wheelSizeInch' || key === 'wheelSize' || key === 'rimInches') {
        const num = Number(value);
        next.wheelSizeInch = num;
        next.wheelSize = num;
        next.rimInches = num;
      } else if (key === 'wheelStyle' || key === 'alloyStyle' || key === 'rimStyle') {
        next.wheelStyle = value;
        next.alloyStyle = value;
        next.rimStyle = value;
      } else if (key === 'alloyColor' || key === 'rimColor') {
        next.alloyColor = value;
        next.rimColor = value;
      } else if (key === 'alloyFinish' || key === 'rimFinish') {
        next.alloyFinish = value;
        next.rimFinish = value;
      }
      return next;
    });
  };

  const resetToStock = () => {
    const stock = STOCK_FALLBACKS[currentCarId] || {};
    setConfig(prev => ({
      ...prev,
      ...stock,
      paintFinish: 'metallic',
      wheelSizeInch: 17,
      caliperColor: 'stock',
      headlights: 'bi-led',
      smokedTaillights: false,
      underbodyNeon: false,
      upholstery: 'stock',
      ambientLighting: false,
      exhaust: 'stock'
    }));
    setIsExploded(false);
  };

  const loadBuild = (build) => {
    if (build.carId) {
      setCurrentCarId(build.carId);
    }
    if (build.configuration) {
      setConfig(build.configuration);
    }
  };

  const loadBuildByShareCode = async (code) => {
    try {
      const res = await buildsApi.getByShareCode(code);
      if (res.success && res.build) {
        loadBuild(res.build);
        return res.build;
      }
    } catch (err) {
      console.warn('Could not load shared build:', err.message);
    }
  };

  // Auto-load shared build if ?build=THAR-XXXX is present in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('build');
    if (code) {
      loadBuildByShareCode(code);
    }
  }, []);

  // Keyboard Shortcuts (R to reset, L for headlights, 1-5 for camera presets)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'r' || e.key === 'R') {
        setViewMode('exterior');
        setCameraPreset(1);
        setIsExploded(false);
      } else if (e.key === 'l' || e.key === 'L') {
        setHeadlightsOn(prev => !prev);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        setCameraPreset(parseInt(e.key, 10));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const value = {
    currentCarId,
    carsCatalog,
    config,
    viewMode,
    setViewMode,
    cameraPreset,
    setCameraPreset,
    isExploded,
    setIsExploded,
    isComparisonMode,
    setIsComparisonMode,
    isCinematicReel,
    setIsCinematicReel,
    headlightsOn,
    setHeadlightsOn,
    environment,
    setEnvironment,
    isRevving,
    triggerExhaustRev,
    activeTab,
    setActiveTab,
    isRtoModalOpen,
    setIsRtoModalOpen,
    isEmiModalOpen,
    setIsEmiModalOpen,
    isSaveModalOpen,
    setIsSaveModalOpen,
    isGarageDrawerOpen,
    setIsGarageDrawerOpen,
    isPrivacyModalOpen,
    setIsPrivacyModalOpen,
    isGlbImportModalOpen,
    setIsGlbImportModalOpen,
    customGlbUrl,
    setCustomGlbUrl,
    customGlbName,
    loadCustomGlbFile,
    clearCustomGlb,
    selectCar,
    updateConfig,
    resetToStock,
    loadBuild,
    loadBuildByShareCode
  };

  return <CustomizerContext.Provider value={value}>{children}</CustomizerContext.Provider>;
}

export function useCustomizer() {
  const ctx = useContext(CustomizerContext);
  if (!ctx) {
    throw new Error('useCustomizer must be used within a CustomizerProvider');
  }
  return ctx;
}
