import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const AudioEngineContext = createContext(null);

const CHORD_PROGRESSION = [
  [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
  [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
  [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
  [196.0, 246.94, 293.66, 329.63, 440.0],  // G6add9
];

function createImpulseResponse(ctx, duration = 2.6, decay = 2.8) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

export function AudioProvider({ children }) {
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const padGainRef = useRef(null);
  const padFilterRef = useRef(null);
  const reverbNodeRef = useRef(null);
  const chordIntervalRef = useRef(null);
  const chordIndexRef = useRef(0);
  const lastTickTimeRef = useRef(0);
  const ambientStartedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();

      const masterGain = ctx.createGain();
      masterGain.gain.value = isMutedRef.current ? 0 : 0.85;
      masterGain.connect(ctx.destination);

      const reverb = ctx.createConvolver();
      reverb.buffer = createImpulseResponse(ctx, 2.8, 3.0);
      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.34;
      reverb.connect(reverbGain);
      reverbGain.connect(masterGain);

      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 820;
      padFilter.Q.value = 0.7;

      const padGain = ctx.createGain();
      padGain.gain.value = 0.22;

      padFilter.connect(padGain);
      padGain.connect(masterGain);
      padGain.connect(reverb);

      ctxRef.current = ctx;
      masterGainRef.current = masterGain;
      padGainRef.current = padGain;
      padFilterRef.current = padFilter;
      reverbNodeRef.current = reverb;
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const triggerPadChord = useCallback((freqs, duration = 5.4) => {
    const ctx = ctxRef.current;
    const padFilter = padFilterRef.current;
    if (!ctx || !padFilter) return;

    const now = ctx.currentTime;
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 4.5, now);

      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(0.065 / Math.sqrt(freqs.length), now + 1.4);
      voiceGain.gain.setValueAtTime(0.06 / Math.sqrt(freqs.length), now + duration - 1.8);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(voiceGain);
      voiceGain.connect(padFilter);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }, []);

  const startAmbient = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;

    if (!ambientStartedRef.current) {
      ambientStartedRef.current = true;
      chordIndexRef.current = 0;
      triggerPadChord(CHORD_PROGRESSION[0], 5.6);

      chordIntervalRef.current = window.setInterval(() => {
        if (!ctxRef.current || ctxRef.current.state !== 'running') return;
        chordIndexRef.current = (chordIndexRef.current + 1) % CHORD_PROGRESSION.length;
        triggerPadChord(CHORD_PROGRESSION[chordIndexRef.current], 5.6);
      }, 4800);
    }

    setIsPlaying(true);
  }, [ensureContext, triggerPadChord]);

  const toggleMute = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;

    if (!ambientStartedRef.current) {
      isMutedRef.current = false;
      setIsMuted(false);
      startAmbient();
      return;
    }

    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (masterGainRef.current) {
      const now = ctx.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setValueAtTime(masterGainRef.current.gain.value, now);
      masterGainRef.current.gain.linearRampToValueAtTime(nextMuted ? 0 : 0.85, now + 0.25);
    }
  }, [ensureContext, startAmbient]);

  const playUnwrapSound = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || isMutedRef.current) return;

    const now = ctx.currentTime;
    const masterGain = masterGainRef.current;
    const reverb = reverbNodeRef.current;

    // Satin ribbon whoosh using bandpass-filtered white noise
    const bufferSize = Math.floor(ctx.sampleRate * 0.9);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(360, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.42);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.88);
    filter.Q.value = 1.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.14, now + 0.18);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);
    if (reverb) noiseGain.connect(reverb);
    noise.start(now);

    // Warm harp glissando
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const start = now + 0.08 + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.07, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);

      osc.connect(gain);
      gain.connect(masterGain);
      if (reverb) gain.connect(reverb);
      osc.start(start);
      osc.stop(start + 1.45);
    });
  }, [ensureContext]);

  const playTickSound = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || isMutedRef.current) return;

    const perfNow = performance.now();
    if (perfNow - lastTickTimeRef.current < 70) return;
    lastTickTimeRef.current = perfNow;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.032);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    osc.connect(gain);
    gain.connect(masterGainRef.current);
    osc.start(now);
    osc.stop(now + 0.04);
  }, [ensureContext]);

  const playBlowSound = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || isMutedRef.current) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.75);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.72);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGainRef.current);
    noise.start(now);
  }, [ensureContext]);

  const swellCelebrationMusic = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;

    if (!ambientStartedRef.current) {
      startAmbient();
    }

    const now = ctx.currentTime;
    if (padGainRef.current && padFilterRef.current) {
      padGainRef.current.gain.cancelScheduledValues(now);
      padGainRef.current.gain.setValueAtTime(padGainRef.current.gain.value, now);
      padGainRef.current.gain.linearRampToValueAtTime(0.42, now + 1.2);
      padGainRef.current.gain.linearRampToValueAtTime(0.24, now + 5.5);

      padFilterRef.current.frequency.cancelScheduledValues(now);
      padFilterRef.current.frequency.setValueAtTime(padFilterRef.current.frequency.value, now);
      padFilterRef.current.frequency.linearRampToValueAtTime(2100, now + 1.4);
      padFilterRef.current.frequency.linearRampToValueAtTime(920, now + 5.5);
    }

    if (isMutedRef.current) return;

    // Luminous celebratory celesta chime cascade
    const finaleNotes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1174.66, 1567.98, 2093.0];
    finaleNotes.forEach((freq, idx) => {
      const start = now + 0.15 + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.085, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);

      osc.connect(gain);
      gain.connect(masterGainRef.current);
      if (reverbNodeRef.current) gain.connect(reverbNodeRef.current);
      osc.start(start);
      osc.stop(start + 2.25);
    });
  }, [ensureContext, startAmbient]);

  useEffect(() => {
    return () => {
      if (chordIntervalRef.current) {
        window.clearInterval(chordIntervalRef.current);
      }
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const value = {
    isPlaying,
    isMuted,
    startAmbient,
    toggleMute,
    playUnwrapSound,
    playTickSound,
    playBlowSound,
    swellCelebrationMusic,
  };

  return <AudioEngineContext.Provider value={value}>{children}</AudioEngineContext.Provider>;
}

export function useAudioEngine() {
  const ctx = useContext(AudioEngineContext);
  if (!ctx) {
    throw new Error('useAudioEngine must be used inside AudioProvider');
  }
  return ctx;
}

export default function AudioController() {
  const { isPlaying, isMuted, toggleMute } = useAudioEngine();
  const activeSound = isPlaying && !isMuted;

  return (
    <div className="fixed top-5 right-5 z-40 sm:top-7 sm:right-8">
      <button
        type="button"
        onClick={toggleMute}
        aria-label="Toggle ambient celebration soundtrack"
        aria-pressed={activeSound}
        data-cursor="AUDIO"
        className="group flex cursor-pointer items-center gap-3 rounded-full border border-[#231B15]/15 bg-[#FFFDF8]/85 px-3.5 py-2 text-xs tracking-[0.18em] text-[#231B15] uppercase shadow-[0_10px_30px_rgba(35,27,21,0.08)] backdrop-blur-md transition-[border-color,background-color,transform] duration-200 hover:border-[#C89B54] hover:bg-[#FFFDF8] active:scale-95"
      >
        {/* Minimalist spinning vinyl disc */}
        <span
          aria-hidden="true"
          className={`relative flex h-7 w-7 items-center justify-center rounded-full border border-[#C89B54]/70 bg-[#231B15] ${
            activeSound ? 'animate-vinyl' : ''
          }`}
        >
          <span className="h-3.5 w-3.5 rounded-full border border-[#FAF5EC]/25" />
          <span className="absolute h-2 w-2 rounded-full bg-[#DFBE84]" />
        </span>

        {/* Equalizer bars */}
        <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
          {[0, 0.18, 0.34, 0.12].map((delay, idx) => (
            <span
              key={idx}
              style={{ animationDelay: `${delay}s` }}
              className={`w-[2px] rounded-full bg-[#B47A30] transition-all duration-300 ${
                activeSound ? 'animate-eq-bar h-3.5 opacity-100' : 'h-1 opacity-40'
              }`}
            />
          ))}
        </span>

        <span className="hidden font-sans text-[10px] font-medium tracking-[0.2em] text-[#231B15]/85 sm:inline">
          {activeSound ? 'Sound On' : 'Muted'}
        </span>

        {activeSound ? (
          <Volume2 className="h-3.5 w-3.5 text-[#B47A30]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-[#66574A]" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
