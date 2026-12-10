/**
 * High-reliability Web Audio API sound synthesizer for Emergency Gas Leak Warnings.
 * Does not depend on external MP3/WAV assets and works 100% offline & in all modern browsers.
 */

class AudioAlertSystem {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private isMuted = false;
  private intervalId: number | null = null;
  private currentGainNode: GainNode | null = null;

  private getAudioContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Synthesize a crisp dual-tone emergency warning siren pulse
   */
  private playSirenPulse() {
    if (this.isMuted) return;

    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Primary Warning Oscillator
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';

      // Modulate frequency for urgent emergency siren sweep (700Hz -> 1100Hz)
      osc1.frequency.setValueAtTime(750, now);
      osc1.frequency.exponentialRampToValueAtTime(1150, now + 0.18);
      osc1.frequency.exponentialRampToValueAtTime(750, now + 0.36);

      osc2.frequency.setValueAtTime(375, now);
      osc2.frequency.exponentialRampToValueAtTime(575, now + 0.18);
      osc2.frequency.exponentialRampToValueAtTime(375, now + 0.36);

      // Volume envelope for punchy, attention-grabbing pulses
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(0.28, now + 0.03);
      gainNode.gain.setValueAtTime(0.28, now + 0.3);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      // Connect nodes to destination
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.4);
      osc2.stop(now + 0.4);
    } catch {
      // Audio context might be restricted before interaction
    }
  }

  /**
   * Start continuous repeating emergency gas leak alarm
   */
  public startAlarm() {
    this.isPlaying = true;
    this.playSirenPulse();

    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
    }

    // Play urgent pulse every 500ms
    this.intervalId = window.setInterval(() => {
      if (this.isPlaying && !this.isMuted) {
        this.playSirenPulse();
      }
    }, 500);
  }

  /**
   * Stop the audible alert completely
   */
  public stopAlarm() {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.currentGainNode && this.ctx) {
      try {
        this.currentGainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
  }

  /**
   * Toggle mute status
   */
  public toggleMute(muted?: boolean): boolean {
    if (typeof muted === 'boolean') {
      this.isMuted = muted;
    } else {
      this.isMuted = !this.isMuted;
    }
    return this.isMuted;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Play single short confirmation beep
   */
  public playBeep(freq = 880, duration = 0.15) {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  }
}

export const audioAlert = new AudioAlertSystem();
