import { useRef, useState, useCallback, useEffect } from 'react';

interface CosmicAudioOptions {
  waveform: OscillatorType;
  tempo: number;
  element: string;
}

// Element to frequency base mapping (based on element characteristics)
const ELEMENT_FREQUENCIES: Record<string, number> = {
  Fire: 440,    // A4 - bright, energetic
  Earth: 261.63, // C4 - grounded, stable
  Air: 523.25,  // C5 - light, airy
  Water: 329.63, // E4 - flowing, emotional
};

// Element to additional harmonics
const ELEMENT_HARMONICS: Record<string, number[]> = {
  Fire: [1, 1.5, 2, 3],     // Bold harmonics
  Earth: [1, 2, 4],          // Solid, foundational
  Air: [1, 1.5, 2, 2.5, 3],  // Complex, bright
  Water: [1, 2, 3, 4, 5],    // Rich overtones
};

export function useCosmicAudio({ waveform, tempo, element }: CosmicAudioOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.3);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);

  const baseFreq = ELEMENT_FREQUENCIES[element] || 440;
  const harmonics = ELEMENT_HARMONICS[element] || [1, 2, 3];

  const createAudioNodes = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }

    const ctx = audioCtxRef.current;

    // Master gain node
    const masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    gainNodeRef.current = masterGain;

    // Filter for tone shaping
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2000;
    filter.Q.value = 1;
    filterRef.current = filter;

    // Reverb using convolver (simple delay-based)
    const convolver = ctx.createConvolver();
    const reverbLength = ctx.sampleRate * 2; // 2 second reverb
    const reverbBuffer = ctx.createBuffer(2, reverbLength, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = reverbBuffer.getChannelData(channel);
      for (let i = 0; i < reverbLength; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (reverbLength * 0.3));
      }
    }
    convolver.buffer = reverbBuffer;

    // Dry/wet mixer for reverb
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.6;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.4;

    // LFO for subtle modulation
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.1 + (tempo / 1000); // Slow modulation
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 5; // Subtle pitch modulation
    lfo.connect(lfoGain);
    lfoRef.current = lfo;

    // Create oscillators for each harmonic
    const oscillators: OscillatorNode[] = [];
    harmonics.forEach((harmonic, index) => {
      const osc = ctx.createOscillator();
      osc.type = waveform;
      osc.frequency.value = baseFreq * harmonic;

      // Connect LFO to frequency for subtle vibrato
      lfoGain.connect(osc.frequency);

      // Individual gain for each harmonic (decreasing amplitude)
      const oscGain = ctx.createGain();
      oscGain.gain.value = (1 / (index + 1)) * 0.5;

      osc.connect(oscGain);
      oscGain.connect(filter);

      oscillators.push(osc);
    });

    oscillatorsRef.current = oscillators;

    // Connect signal chain
    filter.connect(dryGain);
    filter.connect(convolver);
    convolver.connect(wetGain);

    dryGain.connect(masterGain);
    wetGain.connect(masterGain);
    masterGain.connect(ctx.destination);

    return { oscillators, lfo, ctx };
  }, [baseFreq, harmonics, tempo, volume, waveform]);

  const start = useCallback(() => {
    const { oscillators, lfo, ctx } = createAudioNodes();

    // Start all oscillators
    const now = ctx.currentTime;
    oscillators.forEach((osc) => {
      osc.start(now);
    });
    lfo.start(now);

    // Fade in
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setValueAtTime(0, now);
      gainNodeRef.current.gain.linearRampToValueAtTime(volume, now + 0.5);
    }

    setIsPlaying(true);
  }, [createAudioNodes, volume]);

  const stop = useCallback(() => {
    if (!audioCtxRef.current || !gainNodeRef.current) return;

    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    // Fade out
    gainNodeRef.current.gain.linearRampToValueAtTime(0, now + 0.5);

    // Stop oscillators after fade
    setTimeout(() => {
      oscillatorsRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Oscillator already stopped
        }
      });
      oscillatorsRef.current = [];

      if (lfoRef.current) {
        try {
          lfoRef.current.stop();
          lfoRef.current.disconnect();
        } catch {
          // LFO already stopped
        }
        lfoRef.current = null;
      }

      setIsPlaying(false);
    }, 600);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  // Update volume when changed
  useEffect(() => {
    if (gainNodeRef.current && isPlaying) {
      gainNodeRef.current.gain.setTargetAtTime(volume, audioCtxRef.current!.currentTime, 0.1);
    }
  }, [volume, isPlaying]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isPlaying) {
        stop();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [isPlaying, stop]);

  return {
    isPlaying,
    volume,
    toggle,
    start,
    stop,
    setVolume,
  };
}
