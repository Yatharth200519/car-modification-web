import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const AudioContextState = createContext(null);

export function AudioProvider({ children }) {
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('garage_audio_muted') === 'true';
  });

  const audioCtxRef = useRef(null);

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const toggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      localStorage.setItem('garage_audio_muted', String(next));
      return next;
    });
  };

  // Procedural Engine Ignition & Turbine Spool Sound
  const playIgniteSound = () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Starter motor crank pulse oscillator
      const starterOsc = ctx.createOscillator();
      const starterGain = ctx.createGain();
      starterOsc.type = 'sawtooth';
      starterOsc.frequency.setValueAtTime(45, now);
      starterOsc.frequency.exponentialRampToValueAtTime(140, now + 0.4);

      starterGain.gain.setValueAtTime(0.001, now);
      starterGain.gain.linearRampToValueAtTime(0.3, now + 0.1);
      starterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      starterOsc.connect(starterGain);
      starterGain.connect(ctx.destination);
      starterOsc.start(now);
      starterOsc.stop(now + 0.5);

      // 2. High-rev ignition boom
      const boomOsc = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boomOsc.type = 'triangle';
      boomOsc.frequency.setValueAtTime(90, now + 0.4);
      boomOsc.frequency.exponentialRampToValueAtTime(320, now + 0.7);
      boomOsc.frequency.exponentialRampToValueAtTime(110, now + 1.6);

      boomGain.gain.setValueAtTime(0.001, now + 0.4);
      boomGain.gain.linearRampToValueAtTime(0.4, now + 0.6);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

      boomOsc.connect(boomGain);
      boomGain.connect(ctx.destination);
      boomOsc.start(now + 0.4);
      boomOsc.stop(now + 1.8);

      // 3. Low-frequency exhaust rumble
      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowpass';
      lowFilter.frequency.setValueAtTime(180, now);

      const rumbleOsc = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      rumbleOsc.type = 'sawtooth';
      rumbleOsc.frequency.setValueAtTime(55, now + 0.5);
      rumbleOsc.frequency.linearRampToValueAtTime(65, now + 1.2);
      rumbleOsc.frequency.linearRampToValueAtTime(45, now + 2.0);

      rumbleGain.gain.setValueAtTime(0.001, now + 0.5);
      rumbleGain.gain.linearRampToValueAtTime(0.25, now + 0.8);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

      rumbleOsc.connect(lowFilter);
      lowFilter.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      rumbleOsc.start(now + 0.5);
      rumbleOsc.stop(now + 2.0);
    } catch (e) {
      console.warn('Audio synthesis notice:', e);
    }
  };

  // Indian Dual-Tone Horn (410Hz & 490Hz trumpet acoustics)
  const playHornSound = () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(410, now);
      osc2.frequency.setValueAtTime(490, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now);
      filter.Q.setValueAtTime(1.2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.05);
      gain.gain.setValueAtTime(0.35, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } catch (e) {
      console.warn('Horn synthesis notice:', e);
    }
  };

  // Advanced Multi-Cylinder Engine Acceleration Rev & Decel Backfire Synthesizer
  const playRevSound = async (exhaustType = 'stock') => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const now = ctx.currentTime;
      const type = (exhaustType || 'stock').toLowerCase();

      // Parameter scaling by exhaust architecture:
      // OEM: quiet smooth hum
      // Cat-Back: deep bass growl
      // Valvetronic: aggressive bark with dual-mode resonance
      // Straight Pipe Decat: loud raw roar + gunshot backfire pops
      const isStraight = type.includes('straight') || type.includes('decat');
      const isValve = type.includes('valvetronic');
      const isSport = type.includes('sport') || type.includes('catback');
      const isStock = !isStraight && !isValve && !isSport;

      const masterGain = ctx.createGain();
      const peakVolume = isStraight ? 0.45 : isValve ? 0.38 : isSport ? 0.32 : 0.22;
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(peakVolume, now + 0.18);
      masterGain.gain.setValueAtTime(peakVolume, now + 0.45);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      masterGain.connect(ctx.destination);

      // 1. Primary Engine Oscillator (RPM frequency sweep: 28Hz idle -> 180-260Hz redline -> decel)
      const maxFreq = isStraight ? 245 : isValve ? 230 : isSport ? 210 : 175;
      const osc1 = ctx.createOscillator();
      osc1.type = isStraight ? 'sawtooth' : isSport || isValve ? 'sawtooth' : 'triangle';
      osc1.frequency.setValueAtTime(32, now);
      osc1.frequency.exponentialRampToValueAtTime(maxFreq, now + 0.45);
      osc1.frequency.exponentialRampToValueAtTime(45, now + 1.6);

      // 2. Secondary Harmonic Oscillator (Cylinder firing interval detune)
      const osc2 = ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(64, now);
      osc2.frequency.exponentialRampToValueAtTime(maxFreq * 1.5, now + 0.45);
      osc2.frequency.exponentialRampToValueAtTime(90, now + 1.6);

      // 3. Sub-bass Throaty Exhaust Rumble Oscillator (40Hz - 85Hz)
      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(42, now);
      subOsc.frequency.linearRampToValueAtTime(88, now + 0.45);
      subOsc.frequency.linearRampToValueAtTime(38, now + 1.8);

      // 4. Lowpass Resonant Filter simulating exhaust pipe acoustics
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      const maxFilterFreq = isStraight ? 3400 : isValve ? 2400 : isSport ? 1600 : 700;
      filter.frequency.setValueAtTime(350, now);
      filter.frequency.exponentialRampToValueAtTime(maxFilterFreq, now + 0.45);
      filter.frequency.exponentialRampToValueAtTime(280, now + 1.6);
      filter.Q.setValueAtTime(isStraight ? 4.5 : isValve ? 3.0 : 1.8, now);

      // Connect oscillators to filter & master gain
      osc1.connect(filter);
      osc2.connect(filter);
      subOsc.connect(masterGain);
      filter.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      subOsc.start(now);
      osc1.stop(now + 1.8);
      osc2.stop(now + 1.8);
      subOsc.stop(now + 1.8);

      // 5. Deceleration Backfire Crackles & Gunshot Pops on throttle lift-off!
      if (!isStock) {
        const crackleCount = isStraight ? 6 : isValve ? 4 : 2;
        for (let i = 0; i < crackleCount; i++) {
          const popTime = now + 0.55 + i * (isStraight ? 0.16 : 0.22) + Math.random() * 0.05;
          // Noise burst buffer
          const bufferSize = Math.floor(ctx.sampleRate * 0.045);
          const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let j = 0; j < bufferSize; j++) {
            output[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.25));
          }
          const whiteNoise = ctx.createBufferSource();
          whiteNoise.buffer = noiseBuffer;

          const popFilter = ctx.createBiquadFilter();
          popFilter.type = 'bandpass';
          popFilter.frequency.setValueAtTime(isStraight ? 1400 : 850, popTime);
          popFilter.Q.setValueAtTime(2.0, popTime);

          const popGain = ctx.createGain();
          const popVol = (isStraight ? 0.55 : isValve ? 0.35 : 0.20) * (1 - i * 0.12);
          popGain.gain.setValueAtTime(popVol, popTime);
          popGain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.05);

          whiteNoise.connect(popFilter);
          popFilter.connect(popGain);
          popGain.connect(ctx.destination);

          whiteNoise.start(popTime);
          whiteNoise.stop(popTime + 0.06);
        }
      }
    } catch (e) {
      console.warn('Rev synthesis notice:', e);
    }
  };

  // Mechanical Click / Ratchet for UI interaction
  const playPartSnap = () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      // Ignore
    }
  };

  return (
    <AudioContextState.Provider
      value={{
        isMuted,
        toggleMute,
        playIgniteSound,
        playHornSound,
        playRevSound,
        playPartSnap
      }}
    >
      {children}
    </AudioContextState.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContextState);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}
