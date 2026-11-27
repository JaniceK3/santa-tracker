import { CHRISTMAS_SONGS } from '../data/christmasSongs';

export interface MusicPlayerState {
  isPlaying: boolean;
  trackIndex: number;
  noteIndex: number;
  totalNotes: number;
  volume: number;
  isLooping: boolean;
}

type Listener = (state: MusicPlayerState) => void;

/**
 * Procedural Web Audio synthesizer for:
 * - Celesta arrival & door unlock chimes
 * - Polyphonic 4-carol Christmas Music Box sequencer (Jingle Bells default)
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  // Music player state
  private musicState: MusicPlayerState = {
    isPlaying: false,
    trackIndex: 0, // Default: Jingle Bells
    noteIndex: 0,
    totalNotes: CHRISTMAS_SONGS[0].notes.length,
    volume: 0.65,
    isLooping: true,
  };
  private musicTimer: number | null = null;
  private listeners = new Set<Listener>();

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.pauseMusic();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public subscribeMusic(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.musicState });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitMusic() {
    const snap = { ...this.musicState };
    this.listeners.forEach((cb) => cb(snap));
  }

  public getMusicState(): MusicPlayerState {
    return { ...this.musicState };
  }

  /** Warm celesta arpeggio when Santa arrives at a major stop */
  public playArrivalChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.75);
    });
  }

  /** Cozy bell chime when unlocking an Advent calendar door or saving a wish */
  public playDoorUnlockChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 880.0, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.07 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.7);
    });
  }

  // --- Christmas Music Player Sequencer ---
  private scheduleNextNote() {
    if (!this.musicState.isPlaying) return;
    const song = CHRISTMAS_SONGS[this.musicState.trackIndex];
    if (!song) return;

    const note = song.notes[this.musicState.noteIndex];
    const beatMs = (60 / song.bpm) * 1000;
    const durationMs = Math.max(120, note.beats * beatMs);

    const ctx = this.ensureContext();
    if (ctx && note.freq > 0) {
      const now = ctx.currentTime;
      const durSec = durationMs / 1000;
      const vol = this.musicState.volume;

      // Lead celesta voice
      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = 'triangle';
      leadOsc.frequency.setValueAtTime(note.freq, now);

      leadGain.gain.setValueAtTime(0.0001, now);
      leadGain.gain.exponentialRampToValueAtTime(0.11 * vol, now + 0.02);
      leadGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 0.95);

      leadOsc.connect(leadGain);
      leadGain.connect(ctx.destination);
      leadOsc.start(now);
      leadOsc.stop(now + durSec);

      // Gentle bell overtone
      const bellOsc = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(note.freq * 2, now);
      bellGain.gain.setValueAtTime(0.0001, now);
      bellGain.gain.exponentialRampToValueAtTime(0.028 * vol, now + 0.01);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(durSec, 0.45));
      bellOsc.connect(bellGain);
      bellGain.connect(ctx.destination);
      bellOsc.start(now);
      bellOsc.stop(now + Math.min(durSec, 0.48));

      // Warm bass accompaniment
      if (note.bassFreq) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(note.bassFreq, now);
        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.exponentialRampToValueAtTime(0.075 * vol, now + 0.04);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.4);
        bassOsc.connect(bassGain);
        bassGain.connect(ctx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + durSec * 1.45);
      }
    }

    this.emitMusic();

    this.musicTimer = window.setTimeout(() => {
      if (!this.musicState.isPlaying) return;
      const nextNote = this.musicState.noteIndex + 1;
      if (nextNote < song.notes.length) {
        this.musicState.noteIndex = nextNote;
        this.scheduleNextNote();
      } else if (this.musicState.isLooping) {
        this.musicState.noteIndex = 0;
        this.scheduleNextNote();
      } else {
        // Advance to next track automatically
        const nextTrack = (this.musicState.trackIndex + 1) % CHRISTMAS_SONGS.length;
        this.musicState.trackIndex = nextTrack;
        this.musicState.noteIndex = 0;
        this.musicState.totalNotes = CHRISTMAS_SONGS[nextTrack].notes.length;
        this.scheduleNextNote();
      }
    }, durationMs);
  }

  public playMusic() {
    if (this.muted) {
      this.muted = false;
    }
    if (this.musicTimer) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicState.isPlaying = true;
    this.scheduleNextNote();
  }

  public pauseMusic() {
    this.musicState.isPlaying = false;
    if (this.musicTimer) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.emitMusic();
  }

  public toggleMusic() {
    if (this.musicState.isPlaying) {
      this.pauseMusic();
    } else {
      this.playMusic();
    }
  }

  public selectTrack(index: number) {
    const safeIdx = ((index % CHRISTMAS_SONGS.length) + CHRISTMAS_SONGS.length) % CHRISTMAS_SONGS.length;
    const wasPlaying = this.musicState.isPlaying;
    if (this.musicTimer) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicState.trackIndex = safeIdx;
    this.musicState.noteIndex = 0;
    this.musicState.totalNotes = CHRISTMAS_SONGS[safeIdx].notes.length;
    if (wasPlaying) {
      this.scheduleNextNote();
    } else {
      this.emitMusic();
    }
  }

  public nextTrack() {
    this.selectTrack(this.musicState.trackIndex + 1);
  }

  public prevTrack() {
    this.selectTrack(this.musicState.trackIndex - 1);
  }

  public setVolume(vol: number) {
    this.musicState.volume = Math.max(0, Math.min(1, vol));
    this.emitMusic();
  }

  public toggleLoop() {
    this.musicState.isLooping = !this.musicState.isLooping;
    this.emitMusic();
  }
}

export const soundEngine = new SoundEngine();
