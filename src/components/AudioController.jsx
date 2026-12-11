import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const AudioEngineContext = createContext(null);

const AMBIENT_TRACK_FILE = 'WhatsApp Audio 2026-12-11 at 2.30.42 PM.mp4';

function getAmbientTrackUrl() {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${encodeURI(AMBIENT_TRACK_FILE)}`;
}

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
  const reverbNodeRef = useRef(null);
  const audioElRef = useRef(null);
  const volumeFadeRef = useRef(null);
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
      reverb.buffer = createImpulseResponse(ctx, 2.4, 2.8);
      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.28;
      reverb.connect(reverbGain);
      reverbGain.connect(masterGain);

      ctxRef.current = ctx;
      masterGainRef.current = masterGain;
      reverbNodeRef.current = reverb;
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const ensureAudioElement = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioElRef.current) {
      const audio = new Audio(getAmbientTrackUrl());
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.78;
      audio.muted = isMutedRef.current;
      audioElRef.current = audio;
    }
    return audioElRef.current;
  }, []);

  const rampTrackVolume = useCallback((targetVolume, durationMs = 1200) => {
    const audio = audioElRef.current;
    if (!audio) return;
    if (volumeFadeRef.current) {
      cancelAnimationFrame(volumeFadeRef.current);
    }
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVolume - startVol) * t));
      if (t < 1) {
        volumeFadeRef.current = requestAnimationFrame(step);
      }
    };
    volumeFadeRef.current = requestAnimationFrame(step);
  }, []);

  const startAmbient = useCallback(() => {
    ensureContext();
    const audio = ensureAudioElement();
    if (!audio) return;

    ambientStartedRef.current = true;
    audio.muted = isMutedRef.current;

    if (audio.paused) {
      audio.volume = 0.25;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            rampTrackVolume(0.82, 1100);
            setIsPlaying(true);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      } else {
        rampTrackVolume(0.82, 1100);
        setIsPlaying(true);
      }
    } else {
      setIsPlaying(true);
    }
  }, [ensureAudioElement, ensureContext, rampTrackVolume]);

  const toggleMute = useCallback(() => {
    const ctx = ensureContext();
    const audio = ensureAudioElement();

    if (!ambientStartedRef.current) {
      isMutedRef.current = false;
      setIsMuted(false);
      startAmbient();
      return;
    }

    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (audio) {
      audio.muted = nextMuted;
      if (!nextMuted && audio.paused) {
        audio.play().catch(() => {});
      }
    }

    if (ctx && masterGainRef.current) {
      const now = ctx.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setValueAtTime(masterGainRef.current.gain.value, now);
      masterGainRef.current.gain.linearRampToValueAtTime(nextMuted ? 0 : 0.85, now + 0.25);
    }
  }, [ensureAudioElement, ensureContext, startAmbient]);

  const playUnwrapSound = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || isMutedRef.current) return;

    const now = ctx.currentTime;
    const masterGain = masterGainRef.current;
    const reverb = reverbNodeRef.current;

    const bufferSize = Math.floor(ctx.sampleRate * 0.8);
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
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.4);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.8);
    filter.Q.value = 1.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.11, now + 0.16);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);
    if (reverb) noiseGain.connect(reverb);
    noise.start(now);

    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const start = now + 0.08 + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

      osc.connect(gain);
      gain.connect(masterGain);
      if (reverb) gain.connect(reverb);
      osc.start(start);
      osc.stop(start + 1.25);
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

    gain.gain.setValueAtTime(0.04, now);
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
    gain.gain.linearRampToValueAtTime(0.16, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGainRef.current);
    noise.start(now);
  }, [ensureContext]);

  const swellCelebrationMusic = useCallback(() => {
    const ctx = ensureContext();
    if (!ambientStartedRef.current) {
      startAmbient();
    } else {
      rampTrackVolume(1.0, 1200);
    }

    if (!ctx || isMutedRef.current) return;

    const now = ctx.currentTime;
    const finaleNotes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1174.66, 1567.98, 2093.0];
    finaleNotes.forEach((freq, idx) => {
      const start = now + 0.15 + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);

      osc.connect(gain);
      gain.connect(masterGainRef.current);
      if (reverbNodeRef.current) gain.connect(reverbNodeRef.current);
      osc.start(start);
      osc.stop(start + 2.25);
    });
  }, [ensureContext, rampTrackVolume, startAmbient]);

  useEffect(() => {
    // Preload the audio file smoothly on mount
    ensureAudioElement();

    return () => {
      if (volumeFadeRef.current) {
        cancelAnimationFrame(volumeFadeRef.current);
      }
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = '';
        audioElRef.current = null;
      }
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, [ensureAudioElement]);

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
        <span
          aria-hidden="true"
          className={`relative flex h-7 w-7 items-center justify-center rounded-full border border-[#C89B54]/70 bg-[#231B15] ${
            activeSound ? 'animate-vinyl' : ''
          }`}
        >
          <span className="h-3.5 w-3.5 rounded-full border border-[#FAF5EC]/25" />
          <span className="absolute h-2 w-2 rounded-full bg-[#DFBE84]" />
        </span>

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
