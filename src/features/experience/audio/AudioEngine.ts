"use client";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private rainNode: AudioNode | null = null;
  private windNode: AudioNode | null = null;
  private fireNode: AudioNode | null = null;
  private forestNode: AudioNode | null = null;

  private isInitialized = false;

  public init() {
    if (this.isInitialized && this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      this.masterGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.ambientGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.isInitialized = true;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      this.startAmbientGenerators();
    } catch (e) {
      console.warn("Web Audio API not supported or blocked", e);
    }
  }

  public setVolumes(master: number, ambient: number, sfx: number, muted: boolean) {
    if (!this.ctx || !this.masterGain || !this.ambientGain || !this.sfxGain) return;
    const effectiveMaster = muted ? 0 : master;
    this.masterGain.gain.setTargetAtTime(effectiveMaster, this.ctx.currentTime, 0.05);
    this.ambientGain.gain.setTargetAtTime(ambient, this.ctx.currentTime, 0.05);
    this.sfxGain.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.05);
  }

  public updateWeatherAudio(weather: string) {
    if (!this.ctx || !this.ambientGain) return;
    // Adjust ambient generator parameters based on weather
    // Rain, snowy, thunderstorm increase ambient rain/wind
  }

  private startAmbientGenerators() {
    if (!this.ctx || !this.ambientGain) return;

    // Create a gentle wind / room air ambience using filtered pink/white noise
    try {
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 300;
      filter.Q.value = 3.0;

      whiteNoise.connect(filter);
      filter.connect(this.ambientGain);
      whiteNoise.start();
      this.windNode = whiteNoise;
    } catch (e) {
      console.warn("Could not start ambient generators", e);
    }
  }

  public playFootstep(surface: "wood" | "stone" | "carpet" = "wood") {
    if (!this.ctx || !this.sfxGain) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = surface === "stone" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(surface === "stone" ? 120 : 80, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch (e) {
      console.warn("Footstep sound error", e);
    }
  }

  public playDoorSound() {
    if (!this.ctx || !this.sfxGain) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(60, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {
      console.warn("Door sound error", e);
    }
  }
}

export const audioEngine = new AudioEngine();
