// ============================================================================
// SOVEREIGN AUDIO ENGINE v2.0 — PRO BROADCAST EDITION
// Web Audio API, Pro DJ Mikseri, mucizeFM Bağımsız Sanal Radyo & Canlı Padler
// ============================================================================

export interface CustomPadSound {
  id: string;
  name: string;
  audioBuffer: AudioBuffer | null;
  file?: File;
}

export type MusicStyle = 'lofi' | 'house' | 'ambient' | 'acoustic' | 'synthwave';

export class SovereignAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckingGain: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;

  // Broadcast Processing Bus: EQ + Dynamics Compressor / Limiter
  private bassFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private trebleFilter: BiquadFilterNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private isLimiterActive: boolean = true;

  // Deck A
  private audioElA: HTMLAudioElement | null = null;
  private sourceA: MediaElementAudioSourceNode | null = null;
  private gainA: GainNode | null = null;

  // Deck B
  private audioElB: HTMLAudioElement | null = null;
  private sourceB: MediaElementAudioSourceNode | null = null;
  private gainB: GainNode | null = null;

  // Microphone
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private micGain: GainNode | null = null;

  // mucizeFM Independent Virtual Radio (Procedural Broadcast Synthesizer)
  private isFmVirtualPlaying: boolean = false;
  private fmTimer: any = null;
  private fmFilter: BiquadFilterNode | null = null;
  private fmGain: GainNode | null = null;
  private currentStyle: MusicStyle = 'lofi';

  // Custom User Pads
  private customPads: Map<string, AudioBuffer> = new Map();

  // Callbacks
  private onErrorCallback?: (err: string) => void;
  private onDuckingChange?: (isDucking: boolean) => void;

  private isMuted: boolean = false;
  private lastVolume: number = 0.85;

  constructor(
    onError?: (err: string) => void,
    onDuckingChange?: (isDucking: boolean) => void
  ) {
    this.onErrorCallback = onError;
    this.onDuckingChange = onDuckingChange;
  }

  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Analyser Node for live visualizer
      this.analyserNode = this.ctx.createAnalyser();
      this.analyserNode.fftSize = 64;
      this.analyserNode.smoothingTimeConstant = 0.8;

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      // Ducking Gain (Music ducks by -18dB / 0.12 during mic announcement)
      this.duckingGain = this.ctx.createGain();
      this.duckingGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

      // Broadcast Equalizer Nodes
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = 'lowshelf';
      this.bassFilter.frequency.setValueAtTime(120, this.ctx.currentTime);
      this.bassFilter.gain.setValueAtTime(2.0, this.ctx.currentTime); // +2dB broadcast warmth

      this.midFilter = this.ctx.createBiquadFilter();
      this.midFilter.type = 'peaking';
      this.midFilter.frequency.setValueAtTime(1200, this.ctx.currentTime);
      this.midFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);
      this.midFilter.gain.setValueAtTime(0.0, this.ctx.currentTime);

      this.trebleFilter = this.ctx.createBiquadFilter();
      this.trebleFilter.type = 'highshelf';
      this.trebleFilter.frequency.setValueAtTime(7000, this.ctx.currentTime);
      this.trebleFilter.gain.setValueAtTime(1.5, this.ctx.currentTime); // +1.5dB broadcast sparkle

      // Dynamics Compressor / Broadcast Limiter
      this.compressorNode = this.ctx.createDynamicsCompressor();
      this.compressorNode.threshold.setValueAtTime(-20, this.ctx.currentTime);
      this.compressorNode.knee.setValueAtTime(12, this.ctx.currentTime);
      this.compressorNode.ratio.setValueAtTime(5, this.ctx.currentTime);
      this.compressorNode.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressorNode.release.setValueAtTime(0.25, this.ctx.currentTime);

      // Signal Chain:
      // Sources -> DuckingGain -> MasterGain -> Bass -> Mid -> Treble -> Compressor -> Analyser -> Destination
      this.duckingGain.connect(this.masterGain);
      this.masterGain.connect(this.bassFilter);
      this.bassFilter.connect(this.midFilter);
      this.midFilter.connect(this.trebleFilter);
      this.trebleFilter.connect(this.compressorNode);
      this.compressorNode.connect(this.analyserNode);
      this.analyserNode.connect(this.ctx.destination);

      // Setup Deck A
      this.audioElA = new Audio();
      this.audioElA.crossOrigin = 'anonymous';
      this.audioElA.preload = 'none';
      this.audioElA.onerror = () => {
        // If anonymous CORS failed, retry without crossOrigin so audio still plays
        if (this.audioElA && this.audioElA.crossOrigin) {
          const currentSrc = this.audioElA.src;
          this.audioElA.removeAttribute('crossOrigin');
          this.audioElA.src = currentSrc;
          this.audioElA.play().catch(() => {});
        }
      };
      try {
        this.sourceA = this.ctx.createMediaElementSource(this.audioElA);
        this.gainA = this.ctx.createGain();
        this.gainA.gain.setValueAtTime(0.707, this.ctx.currentTime);
        this.sourceA.connect(this.gainA);
        this.gainA.connect(this.duckingGain);
      } catch (e) {
        console.warn('WebAudio sourceA connection note:', e);
      }

      // Setup Deck B
      this.audioElB = new Audio();
      this.audioElB.crossOrigin = 'anonymous';
      this.audioElB.preload = 'none';
      this.audioElB.onerror = () => {
        // If anonymous CORS failed, retry without crossOrigin so audio still plays
        if (this.audioElB && this.audioElB.crossOrigin) {
          const currentSrc = this.audioElB.src;
          this.audioElB.removeAttribute('crossOrigin');
          this.audioElB.src = currentSrc;
          this.audioElB.play().catch(() => {});
        }
      };
      try {
        this.sourceB = this.ctx.createMediaElementSource(this.audioElB);
        this.gainB = this.ctx.createGain();
        this.gainB.gain.setValueAtTime(0.707, this.ctx.currentTime);
        this.sourceB.connect(this.gainB);
        this.gainB.connect(this.duckingGain);
      } catch (e) {
        console.warn('WebAudio sourceB connection note:', e);
      }

      // Setup Virtual mucizeFM generator bus
      this.fmFilter = this.ctx.createBiquadFilter();
      this.fmFilter.type = 'lowpass';
      this.fmFilter.frequency.setValueAtTime(3600, this.ctx.currentTime);
      this.fmGain = this.ctx.createGain();
      this.fmGain.gain.setValueAtTime(0.40, this.ctx.currentTime);
      this.fmGain.connect(this.fmFilter);
      this.fmFilter.connect(this.duckingGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Visualizer Spectrum Data
  public getSpectrumData(buffer: any): void {
    if (this.analyserNode) {
      this.analyserNode.getByteFrequencyData(buffer);
    }
  }

  // Live Stereo VU Meter levels (Returns 0 to 100 for Left and Right channels)
  public getVUMeterData(): { left: number; right: number } {
    if (!this.analyserNode) return { left: 0, right: 0 };
    const pcm = new Uint8Array(32);
    this.analyserNode.getByteFrequencyData(pcm);

    let sumLow = 0;
    let sumHigh = 0;
    for (let i = 0; i < 16; i++) sumLow += pcm[i];
    for (let i = 16; i < 32; i++) sumHigh += pcm[i];

    const left = Math.min(100, Math.round((sumLow / (16 * 255)) * 100 * 1.2));
    const right = Math.min(100, Math.round((sumHigh / (16 * 255)) * 100 * 1.2));
    return { left, right };
  }

  // Master Equalizer Controls
  public setEQ(band: 'bass' | 'mid' | 'treble', db: number) {
    this.init();
    if (!this.ctx) return;
    const clamped = Math.max(-12, Math.min(12, db));
    if (band === 'bass' && this.bassFilter) {
      this.bassFilter.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
    } else if (band === 'mid' && this.midFilter) {
      this.midFilter.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
    } else if (band === 'treble' && this.trebleFilter) {
      this.trebleFilter.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
    }
  }

  public toggleLimiter(): boolean {
    this.init();
    if (!this.ctx || !this.compressorNode) return false;
    this.isLimiterActive = !this.isLimiterActive;
    const threshold = this.isLimiterActive ? -20 : 0;
    this.compressorNode.threshold.setTargetAtTime(threshold, this.ctx.currentTime, 0.05);
    return this.isLimiterActive;
  }

  // Master Volume & Mute
  public setMasterVolume(val: number) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    this.lastVolume = val;
    if (!this.isMuted) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.05);
    }
  }

  public toggleMute(): boolean {
    this.init();
    if (!this.ctx || !this.masterGain) return false;
    this.isMuted = !this.isMuted;
    const target = this.isMuted ? 0.0 : this.lastVolume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    return this.isMuted;
  }

  // Crossfader (Equal Power)
  public setCrossfader(val: number) {
    this.init();
    if (!this.ctx || !this.gainA || !this.gainB) return;
    const norm = Math.max(0, Math.min(100, val)) / 100;
    const volA = Math.cos(norm * 0.5 * Math.PI);
    const volB = Math.sin(norm * 0.5 * Math.PI);
    this.gainA.gain.setTargetAtTime(volA, this.ctx.currentTime, 0.03);
    this.gainB.gain.setTargetAtTime(volB, this.ctx.currentTime, 0.03);
  }

  // Deck A Playback
  public playStreamA(url: string) {
    this.init();
    if (!this.audioElA) return;
    if (this.audioElA.src !== url) {
      this.audioElA.src = url;
    }
    this.audioElA.play().catch(err => {
      console.warn('Stream A playback buffer notice:', err);
    });
  }

  public stopStreamA() {
    if (this.audioElA) this.audioElA.pause();
  }

  // Deck B Playback
  public playStreamB(url: string) {
    this.init();
    if (!this.audioElB) return;
    if (this.audioElB.src !== url) {
      this.audioElB.src = url;
    }
    this.audioElB.play().catch(err => {
      console.warn('Stream B playback buffer notice:', err);
    });
  }

  public stopStreamB() {
    if (this.audioElB) this.audioElB.pause();
  }

  // Set Playback Rate / Pitch
  public setDeckRate(deck: 'A' | 'B', rate: number) {
    const el = deck === 'A' ? this.audioElA : this.audioElB;
    if (el) {
      el.playbackRate = Math.max(0.5, Math.min(2.0, rate));
    }
  }

  // Set Music Style for Virtual Station
  public setMusicStyle(style: MusicStyle) {
    this.currentStyle = style;
  }

  // ============================================================================
  // BAĞIMSIZ MUCİZEFM SANAL RADYOSU (7/24 Procedural Radio Synthesizer)
  // ============================================================================
  public startMucizeFmVirtual(): boolean {
    this.init();
    if (!this.ctx || !this.fmGain) return false;
    this.isFmVirtualPlaying = true;

    // 5 Distinct High-Quality Harmonic Chord Banks
    const lofiChords = [
      [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
      [146.83, 220.0, 261.63, 349.23, 440.0], // Dm9
      [196.0, 246.94, 293.66, 349.23, 440.0], // G9/G13
      [261.63, 329.63, 392.0, 493.88, 587.33]  // Cmaj9
    ];

    const houseChords = [
      [155.56, 196.00, 233.08, 311.13], // Eb minor
      [174.61, 220.00, 261.63, 349.23], // F minor
      [116.54, 174.61, 233.08, 277.18], // Bb minor
      [130.81, 196.00, 261.63, 329.63]  // C minor
    ];

    const ambientChords = [
      [130.81, 261.63, 392.00, 523.25, 659.25], // Cmaj9
      [110.00, 220.00, 329.63, 440.00, 523.25], // Am9
      [87.31, 174.61, 261.63, 349.23, 440.00],  // Fmaj7
      [98.00, 196.00, 293.66, 392.00, 493.88]   // G6
    ];

    const acousticChords = [
      [146.83, 220.00, 293.66, 370.00, 440.00], // D major acoustic
      [110.00, 164.81, 220.00, 277.18, 329.63], // A major
      [123.47, 185.00, 246.94, 293.66, 370.00], // B minor
      [98.00, 146.83, 196.00, 246.94, 293.66]   // G major
    ];

    const synthwaveChords = [
      [110.00, 220.00, 277.18, 329.63, 440.00], // A minor retrowave
      [87.31, 174.61, 220.00, 261.63, 349.23],  // F major
      [130.81, 196.00, 261.63, 329.63, 392.00], // C major
      [98.00, 146.83, 196.00, 246.94, 293.66]   // G major
    ];

    let step = 0;

    const playChordStep = () => {
      if (!this.isFmVirtualPlaying || !this.ctx || !this.fmGain) return;
      const now = this.ctx.currentTime;

      let bank = lofiChords;
      let intervalMs = 2800;
      let chordType: OscillatorType = 'triangle';
      let bassFreq = 55.0;

      if (this.currentStyle === 'house') {
        bank = houseChords;
        intervalMs = 1950;
        chordType = 'sawtooth';
      } else if (this.currentStyle === 'ambient') {
        bank = ambientChords;
        intervalMs = 3800;
        chordType = 'sine';
      } else if (this.currentStyle === 'acoustic') {
        bank = acousticChords;
        intervalMs = 2400;
        chordType = 'triangle';
      } else if (this.currentStyle === 'synthwave') {
        bank = synthwaveChords;
        intervalMs = 2100;
        chordType = 'sawtooth';
      }

      const chord = bank[step % bank.length];
      bassFreq = chord[0] / 2;
      step++;

      // 1. Harmoni / Akor Synthesizer Sesi (Rhodes / Analog Pad)
      chord.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const noteGain = this.ctx!.createGain();

        osc.type = chordType;
        // Subtle detuning for analog chorus effect
        const detuneCents = (idx % 2 === 0 ? 1 : -1) * (idx * 3.5);
        osc.detune.setValueAtTime(detuneCents, now);
        osc.frequency.setValueAtTime(freq, now);

        noteGain.gain.setValueAtTime(0.001, now);
        const attack = this.currentStyle === 'ambient' ? 0.8 : this.currentStyle === 'house' ? 0.08 : 0.25;
        const decay = this.currentStyle === 'ambient' ? 3.4 : this.currentStyle === 'house' ? 1.6 : 2.4;
        const peakVol = this.currentStyle === 'ambient' ? 0.045 : this.currentStyle === 'house' ? 0.06 : 0.055;

        noteGain.gain.linearRampToValueAtTime(peakVol, now + attack);
        noteGain.gain.exponentialRampToValueAtTime(0.0008, now + decay);

        osc.connect(noteGain);
        noteGain.connect(this.fmGain!);

        osc.start(now);
        osc.stop(now + decay + 0.1);
      });

      // 2. Canlı Derin Bas Hattı (Bassline Groove)
      if (this.currentStyle !== 'ambient') {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = this.currentStyle === 'synthwave' ? 'sawtooth' : 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(this.currentStyle === 'house' ? 0.22 : 0.18, now + 0.04);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + (this.currentStyle === 'house' ? 0.45 : 0.85));

        bassOsc.connect(bassGain);
        bassGain.connect(this.fmGain);
        bassOsc.start(now);
        bassOsc.stop(now + (this.currentStyle === 'house' ? 0.5 : 0.9));

        // Offbeat bass bounce (for house and synthwave)
        if (this.currentStyle === 'house' || this.currentStyle === 'synthwave') {
          const bass2 = this.ctx.createOscillator();
          const bass2Gain = this.ctx.createGain();
          bass2.type = 'sawtooth';
          bass2.frequency.setValueAtTime(bassFreq * 1.5, now + 0.25);
          bass2Gain.gain.setValueAtTime(0.12, now + 0.25);
          bass2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          bass2.connect(bass2Gain);
          bass2Gain.connect(this.fmGain);
          bass2.start(now + 0.25);
          bass2.stop(now + 0.46);
        }
      }

      // 3. Akustik / Melodik Arpej Dokunuşu (Lead Motif)
      if (this.currentStyle === 'lofi' || this.currentStyle === 'acoustic' || this.currentStyle === 'synthwave') {
        const arpeggioNotes = [chord[2], chord[3], chord[1], chord[chord.length - 1]];
        arpeggioNotes.forEach((arpFreq, aIdx) => {
          const arpDelay = 0.35 + aIdx * 0.28;
          const arpOsc = this.ctx!.createOscillator();
          const arpGain = this.ctx!.createGain();
          arpOsc.type = this.currentStyle === 'acoustic' ? 'triangle' : 'sine';
          arpOsc.frequency.setValueAtTime(arpFreq * 1.0, now + arpDelay);

          arpGain.gain.setValueAtTime(0.001, now + arpDelay);
          arpGain.gain.linearRampToValueAtTime(0.035, now + arpDelay + 0.03);
          arpGain.gain.exponentialRampToValueAtTime(0.0005, now + arpDelay + 0.45);

          arpOsc.connect(arpGain);
          arpGain.connect(this.fmGain!);
          arpOsc.start(now + arpDelay);
          arpOsc.stop(now + arpDelay + 0.48);
        });
      }

      // 4. Davul Ritimleri (Kick Drum)
      if (this.currentStyle !== 'ambient') {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        const kickPitch = this.currentStyle === 'house' ? 130 : 95;
        kickOsc.frequency.setValueAtTime(kickPitch, now);
        kickOsc.frequency.exponentialRampToValueAtTime(32, now + (this.currentStyle === 'house' ? 0.16 : 0.22));

        kickGain.gain.setValueAtTime(this.currentStyle === 'house' ? 0.28 : 0.20, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        kickOsc.connect(kickGain);
        kickGain.connect(this.fmGain);
        kickOsc.start(now);
        kickOsc.stop(now + 0.26);

        // İkinci vuruş (House / Synthwave 4/4 ritim)
        if (this.currentStyle === 'house' || this.currentStyle === 'synthwave') {
          const kick2 = this.ctx.createOscillator();
          const kick2Gain = this.ctx.createGain();
          kick2.frequency.setValueAtTime(kickPitch, now + 0.5);
          kick2.frequency.exponentialRampToValueAtTime(32, now + 0.65);
          kick2Gain.gain.setValueAtTime(0.24, now + 0.5);
          kick2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
          kick2.connect(kick2Gain);
          kick2Gain.connect(this.fmGain);
          kick2.start(now + 0.5);
          kick2.stop(now + 0.74);
        }
      }

      // 5. Hi-Hat & Shaker Salınımı
      if (this.currentStyle !== 'ambient') {
        [0.15, 0.35, 0.55, 0.75].forEach((hatOffset) => {
          const hatOsc = this.ctx!.createOscillator();
          const hatGain = this.ctx!.createGain();
          hatOsc.type = 'sawtooth';
          hatOsc.frequency.setValueAtTime(9500 + Math.random() * 500, now + hatOffset);
          hatGain.gain.setValueAtTime(0.018, now + hatOffset);
          hatGain.gain.exponentialRampToValueAtTime(0.0001, now + hatOffset + 0.06);
          hatOsc.connect(hatGain);
          hatGain.connect(this.fmGain!);
          hatOsc.start(now + hatOffset);
          hatOsc.stop(now + hatOffset + 0.07);
        });
      }

      this.fmTimer = setTimeout(playChordStep, intervalMs);
    };

    playChordStep();
    return true;
  }

  public setEqPreset(preset: 'broadcast' | 'club' | 'vocal' | 'flat') {
    if (preset === 'broadcast') {
      this.setEQ('bass', 2.5);
      this.setEQ('mid', 0.5);
      this.setEQ('treble', 2.0);
    } else if (preset === 'club') {
      this.setEQ('bass', 6.0);
      this.setEQ('mid', -1.0);
      this.setEQ('treble', 3.5);
    } else if (preset === 'vocal') {
      this.setEQ('bass', -1.5);
      this.setEQ('mid', 4.0);
      this.setEQ('treble', 2.0);
    } else {
      this.setEQ('bass', 0);
      this.setEQ('mid', 0);
      this.setEQ('treble', 0);
    }
  }

  public stopMucizeFmVirtual() {
    this.isFmVirtualPlaying = false;
    if (this.fmTimer) {
      clearTimeout(this.fmTimer);
      this.fmTimer = null;
    }
  }

  // ============================================================================
  // ÇOK SESLİ RADYO JİNGLE VE SAMPLER PADLER (8 Slot Cart Machine)
  // ============================================================================
  public playPadSound(type: string) {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    // Kullanıcının yüklediği özel pad sesi var mı kontrol et
    if (this.customPads.has(type)) {
      const buffer = this.customPads.get(type)!;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(this.masterGain);
      src.start();
      return;
    }

    const now = this.ctx.currentTime;

    if (type === 'station_id') {
      // mucizeFM Resmi İstasyon Kimliği (G4 - B4 - D5 - G5 Chime with sweep)
      const freqs = [392.00, 493.88, 587.33, 783.99];
      freqs.forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.1);
        gain.gain.setValueAtTime(0.001, now + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.25, now + i * 0.1 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 1.2);
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 1.25);
      });
    } else if (type === 'jingle' || type === 'mucizework_id') {
      // @mucizework Lansman Jingle (C5 - E5 - G5 - C6)
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      freqs.forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.08);

        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.22, now + i * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.95);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 1.0);
      });
    } else if (type === 'horn') {
      // Çift Sawtooth Brass Hit with low-pass filter envelope
      const freqs = [233.08, 349.23, 466.16];
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(4500, now);
      filter.frequency.exponentialRampToValueAtTime(800, now + 0.45);
      filter.connect(this.masterGain);

      freqs.forEach(f => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        osc.connect(gain);
        gain.connect(filter);

        osc.start(now);
        osc.stop(now + 0.55);
      });
    } else if (type === 'spot' || type === 'news_intro') {
      // Esnaf Anons / Haber Girişi Chime
      [880, 1318.51, 1760].forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);

        gain.gain.setValueAtTime(0.2, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.7);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.75);
      });
    } else if (type === 'scratch') {
      // Dinamik Vinyl Spinback & Filter Sweep
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);

      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.30);
    } else if (type === 'subboom') {
      // Sub Bass Boom 808
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);

      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.80);
    } else if (type === 'time_beep') {
      // Radyo Saat Başı Bip Sinyali (Bip - Bip - Biip!)
      [0, 0.4, 0.8].forEach((offset, idx) => {
        const isLong = idx === 2;
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, now + offset);
        gain.gain.setValueAtTime(0.25, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + (isLong ? 0.45 : 0.15));
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now + offset);
        osc.stop(now + offset + (isLong ? 0.5 : 0.2));
      });
    } else {
      // Default Harmonic Chime
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }
  }

  // ============================================================================
  // KULLANICI ÖZEL SES DOSYASI YÜKLEME (Custom Pad Slot)
  // ============================================================================
  public async loadCustomPadFile(padId: string, file: File): Promise<boolean> {
    this.init();
    if (!this.ctx) return false;
    try {
      const arrayBuf = await file.arrayBuffer();
      const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
      this.customPads.set(padId, audioBuf);
      return true;
    } catch (e) {
      console.error('Custom audio decode error:', e);
      if (this.onErrorCallback) this.onErrorCallback('Yüklenen ses dosyası çözümlenemedi (MP3/WAV desteklenir)');
      return false;
    }
  }

  // ============================================================================
  // MİKROFON VE GERÇEK DUCKING DEVRESİ (-18dB / 0.12 Gain Azaltma)
  // ============================================================================
  public async toggleMicrophone(enable: boolean): Promise<boolean> {
    this.init();
    if (!this.ctx || !this.duckingGain) return false;
    const now = this.ctx.currentTime;

    if (enable) {
      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.micSource = this.ctx.createMediaStreamSource(this.micStream);
        this.micGain = this.ctx.createGain();
        this.micGain.gain.setValueAtTime(1.15, now);

        this.micSource.connect(this.micGain);
        this.micGain.connect(this.masterGain!);

        // Audio Ducking devresi: Müziği -18dB (0.12 çarpan) seviyesine indir
        this.duckingGain.gain.cancelScheduledValues(now);
        this.duckingGain.gain.linearRampToValueAtTime(0.12, now + 0.08);

        if (this.onDuckingChange) this.onDuckingChange(true);
        return true;
      } catch (err: any) {
        console.warn('Mikrofon erişim hatası:', err);
        if (this.onErrorCallback) this.onErrorCallback('Mikrofon Donanım Hatası / İzin Verilmedi');
        return false;
      }
    } else {
      if (this.micStream) {
        this.micStream.getTracks().forEach(t => t.stop());
        this.micStream = null;
        this.micSource = null;
      }

      // Ducking kapat: Müziği 1.0 tam ses seviyesine geri çıkar
      this.duckingGain.gain.cancelScheduledValues(now);
      this.duckingGain.gain.linearRampToValueAtTime(1.0, now + 0.25);

      if (this.onDuckingChange) this.onDuckingChange(false);
      return false;
    }
  }
}
