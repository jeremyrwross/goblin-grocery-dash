import { HIGH_SCORE_KEY } from '../constants';

const SOUND_MUTED_KEY = `${HIGH_SCORE_KEY}.soundMuted`;

type MusicMode = 'intro' | 'gameplay' | 'none';

class AudioManager {
  private context?: AudioContext;
  private master?: GainNode;
  private musicTimer?: number;
  private mode: MusicMode = 'none';
  private muted = this.readMuted();

  unlock(): void {
    const context = this.getContext();

    if (context.state === 'suspended') {
      void context.resume();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMuted(): boolean {
    this.muted = !this.muted;
    this.applyMasterVolume();

    try {
      window.localStorage.setItem(SOUND_MUTED_KEY, String(this.muted));
    } catch {
      // Sound still works if storage is unavailable.
    }

    return this.muted;
  }

  startIntroMusic(): void {
    if (this.mode === 'intro') {
      return;
    }

    this.setMode('intro');
    this.playIntroPhrase();
    this.musicTimer = window.setInterval(() => this.playIntroPhrase(), 3600);
  }

  startGameplayMusic(): void {
    if (this.mode === 'gameplay') {
      return;
    }

    this.setMode('gameplay');
    this.playGameplayBeat();
    this.musicTimer = window.setInterval(() => this.playGameplayBeat(), 1700);
  }

  stopMusic(): void {
    this.setMode('none');
  }

  playMove(): void {
    this.unlock();
    const now = this.now();

    this.tone(260, 0.03, 0.055, 'triangle', now);
    this.tone(390, 0.025, 0.07, 'triangle', now + 0.035);
  }

  playCollect(): void {
    this.unlock();
    const now = this.now();

    this.tone(620, 0.045, 0.09, 'square', now);
    this.tone(830, 0.04, 0.1, 'square', now + 0.055);
    this.tone(1240, 0.035, 0.11, 'triangle', now + 0.12);
  }

  playCrash(): void {
    this.unlock();
    const now = this.now();

    this.tone(180, 0.09, 0.22, 'sawtooth', now);
    this.tone(92, 0.12, 0.28, 'square', now + 0.08);
  }

  playStart(): void {
    this.unlock();
    const now = this.now();

    this.tone(330, 0.04, 0.08, 'triangle', now);
    this.tone(495, 0.04, 0.08, 'triangle', now + 0.08);
    this.tone(660, 0.045, 0.11, 'triangle', now + 0.16);
  }

  private setMode(mode: MusicMode): void {
    if (this.musicTimer !== undefined) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = undefined;
    }

    this.mode = mode;
  }

  private playIntroPhrase(): void {
    const now = this.now();
    const notes = [196, 247, 294, 247, 330, 294, 247, 196];

    notes.forEach((note, index) => {
      this.tone(note, 0.018, 0.18, 'triangle', now + index * 0.18);
      if (index % 2 === 0) {
        this.tone(note / 2, 0.012, 0.22, 'sine', now + index * 0.18);
      }
    });
  }

  private playGameplayBeat(): void {
    const now = this.now();
    const bass = [98, 123, 147, 123];
    const blips = [392, 494, 587, 494];

    bass.forEach((note, index) => {
      this.tone(note, 0.016, 0.16, 'sine', now + index * 0.38);
      this.tone(blips[index], 0.012, 0.07, 'triangle', now + index * 0.38 + 0.18);
    });
  }

  private tone(
    frequency: number,
    peakVolume: number,
    duration: number,
    type: OscillatorType,
    startTime: number,
  ): void {
    if (this.muted) {
      return;
    }

    const context = this.getContext();
    const master = this.getMaster();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakVolume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.03);
  }

  private now(): number {
    return this.getContext().currentTime;
  }

  private getContext(): AudioContext {
    this.context ??= new AudioContext();
    return this.context;
  }

  private getMaster(): GainNode {
    if (!this.master) {
      this.master = this.getContext().createGain();
      this.master.connect(this.getContext().destination);
      this.applyMasterVolume();
    }

    return this.master;
  }

  private applyMasterVolume(): void {
    if (!this.master) {
      return;
    }

    this.master.gain.value = this.muted ? 0 : 0.65;
  }

  private readMuted(): boolean {
    try {
      return window.localStorage.getItem(SOUND_MUTED_KEY) === 'true';
    } catch {
      return false;
    }
  }
}

export const audioManager = new AudioManager();
