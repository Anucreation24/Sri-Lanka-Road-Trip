import { storageService } from './storageService';

class AudioService {
  private ctx: AudioContext | null = null;
  private isUnlocked = false;
  private engineOscillator: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineRunning = false;

  constructor() {
    // Lazy initialize on first user gesture
    if (typeof window !== 'undefined') {
      const unlockAudio = () => {
        this.initContext();
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
      };
      window.addEventListener('pointerdown', unlockAudio);
      window.addEventListener('keydown', unlockAudio);
    }
  }

  private initContext(): void {
    if (this.ctx && this.ctx.state !== 'closed') {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.isUnlocked = true;
      return;
    }

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.isUnlocked = true;
      }
    } catch (e) {
      console.warn('[AudioService] Web Audio not available:', e);
    }
  }

  private canPlaySfx(): boolean {
    const data = storageService.getData();
    return data.settings.sfx && this.isUnlocked && !!this.ctx;
  }

  public playButtonClick(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.05);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // safe fallback
    }
  }

  public playCoinSound(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // High cheerful two-tone chime
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(987.77, now); // B5
      osc1.frequency.setValueAtTime(1318.51, now + 0.07); // E6

      osc2.frequency.setValueAtTime(1975.53, now); // B6 harmonic
      osc2.frequency.setValueAtTime(2637.02, now + 0.07);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.23);
      osc2.stop(now + 0.23);
    } catch {
      // safe fallback
    }
  }

  public playFuelPickupSound(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 power-up
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = now + idx * 0.06;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.14, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.13);
      });
    } catch {
      // safe fallback
    }
  }

  public playCollisionSound(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Low noise & metallic crunch
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.28);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.31);

      // Trigger mobile haptic feedback if enabled
      this.triggerHaptic(200);
    } catch {
      // safe fallback
    }
  }

  public playCheckpointSound(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const freqs = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
      freqs.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const st = now + i * 0.08;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.18, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(st);
        osc.stop(st + 0.22);
      });
    } catch {
      // safe fallback
    }
  }

  public playVictoryFanfare(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const melody = [
        { f: 523.25, d: 0.12 }, // C5
        { f: 659.25, d: 0.12 }, // E5
        { f: 783.99, d: 0.12 }, // G5
        { f: 1046.5, d: 0.35 }  // C6
      ];
      let offset = 0;
      melody.forEach((item) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const st = now + offset;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.f, st);
        gain.gain.setValueAtTime(0.2, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + item.d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(st);
        osc.stop(st + item.d + 0.02);
        offset += item.d + 0.04;
      });
    } catch {
      // safe fallback
    }
  }

  public playGameOverSound(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [440, 392, 349.23, 293.66]; // A4 -> G4 -> F4 -> D4
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const st = now + idx * 0.16;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(0.2, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(st);
        osc.stop(st + 0.28);
      });
    } catch {
      // safe fallback
    }
  }

  public startEngineSound(): void {
    const data = storageService.getData();
    if (!data.settings.sfx || !this.ctx || this.engineRunning) return;

    try {
      const now = this.ctx.currentTime;
      this.engineOscillator = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();

      this.engineOscillator.type = 'sawtooth';
      this.engineOscillator.frequency.setValueAtTime(65, now); // Low engine idle rumble

      this.engineGain.gain.setValueAtTime(0.03, now);

      this.engineOscillator.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      this.engineOscillator.start();
      this.engineRunning = true;
    } catch {
      // safe fallback
    }
  }

  public updateEnginePitch(speedRatio: number): void {
    if (!this.engineOscillator || !this.engineRunning || !this.ctx) return;
    try {
      // Pitch rises from 60Hz at zero speed to 130Hz at top speed
      const targetFreq = 60 + speedRatio * 70;
      this.engineOscillator.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.1);
    } catch {
      // safe fallback
    }
  }

  public stopEngineSound(): void {
    if (this.engineOscillator && this.engineRunning) {
      try {
        this.engineOscillator.stop();
        this.engineOscillator.disconnect();
      } catch {
        // safe
      }
      this.engineOscillator = null;
      this.engineGain = null;
      this.engineRunning = false;
    }
  }

  public triggerHaptic(durationMs = 150): void {
    const data = storageService.getData();
    if (data.settings.vibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(durationMs);
      } catch {
        // ignore
      }
    }
  }
}

export const audioService = new AudioService();
