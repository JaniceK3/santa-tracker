import {
  Music,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHRISTMAS_SONGS } from '../data/christmasSongs';
import { MusicPlayerState, soundEngine } from '../utils/soundEngine';

interface MusicModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MusicModal({ isOpen, onClose }: MusicModalProps) {
  const [music, setMusic] = useState<MusicPlayerState>(() =>
    soundEngine.getMusicState()
  );

  useEffect(() => {
    return soundEngine.subscribeMusic(setMusic);
  }, []);

  if (!isOpen) return null;

  const currentSong = CHRISTMAS_SONGS[music.trackIndex] ?? CHRISTMAS_SONGS[0];
  const progressPct =
    music.totalNotes > 0
      ? Math.round(((music.noteIndex + 1) / music.totalNotes) * 100)
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Christmas Music Player"
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-sky-300/22 bg-[#080E1C] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-sky-200/12 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/25 bg-amber-400/12">
              <Music className="h-5 w-5 text-amber-300" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Christmas Music Player
              </h2>
              <p className="text-xs text-slate-400">
                Plays continuously while you track Santa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close music modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Now Playing Card */}
        <div className="mt-5 rounded-xl border border-sky-200/12 bg-[#0C1529] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium text-amber-300">
              {music.isPlaying ? 'Now Playing' : 'Ready to Play'}
            </span>
            <span className="font-mono tabular-nums">
              Track {music.trackIndex + 1} of {CHRISTMAS_SONGS.length}
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-2xl font-semibold text-amber-50">
            {currentSong.title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">{currentSong.subtitle}</p>

          {/* Note Progress Bar */}
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-[#F5B942] transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-slate-400">
              <span>{currentSong.bpm} BPM</span>
              <span>{progressPct}%</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => soundEngine.toggleLoop()}
              aria-label={music.isLooping ? 'Disable track loop' : 'Enable track loop'}
              title={music.isLooping ? 'Looping current song' : 'Advance through playlist'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                music.isLooping
                  ? 'border-amber-300/35 bg-amber-400/15 text-amber-300'
                  : 'border-white/10 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Repeat className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => soundEngine.prevTrack()}
              aria-label="Previous song"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#080E1C] text-slate-200 transition-colors hover:bg-white/8 cursor-pointer"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => soundEngine.toggleMusic()}
              aria-label={music.isPlaying ? 'Pause song' : 'Play song'}
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5B942] text-[#080E1C] shadow-lg transition-colors hover:bg-[#f7c660] cursor-pointer"
            >
              {music.isPlaying ? (
                <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-5 w-5 fill-current translate-x-0.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => soundEngine.nextTrack()}
              aria-label="Next song"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#080E1C] text-slate-200 transition-colors hover:bg-white/8 cursor-pointer"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>

          </div>

          {/* Volume Slider */}
          <div className="mt-4 flex items-center gap-3 border-t border-white/8 pt-3">
            <Volume2 className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={music.volume}
              onChange={(e) => soundEngine.setVolume(parseFloat(e.target.value))}
              aria-label="Music volume"
              className="twilight-range w-full"
            />
            <span className="w-8 text-right font-mono text-[11px] tabular-nums text-slate-400">
              {Math.round(music.volume * 100)}%
            </span>
          </div>
        </div>

        {/* Playlist */}
        <div className="mt-4 space-y-1.5">
          <div className="text-xs font-medium text-slate-400">Holiday Carols</div>
          {CHRISTMAS_SONGS.map((song, idx) => {
            const active = idx === music.trackIndex;
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => {
                  soundEngine.selectTrack(idx);
                  if (!music.isPlaying) soundEngine.playMusic();
                }}
                className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-300/35 bg-amber-400/12 text-amber-100'
                    : 'border-white/6 bg-[#0C1529] text-slate-300 hover:border-sky-300/25'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">{song.title}</div>
                  <div className="text-[11px] text-slate-400">{song.subtitle}</div>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-slate-400">
                  {active ? (music.isPlaying ? 'Playing' : 'Selected') : `0${idx + 1}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
