import { Calendar, Compass, Gift, Music, Users, Volume2, VolumeX } from 'lucide-react';
import { CountdownBreakdown } from '../data/flightRoute';

interface TopBarProps {
  countdown: CountdownBreakdown;
  liveViewerCount: number;
  hasActiveWish: boolean;
  isMuted: boolean;
  isMusicPlaying: boolean;
  unlockedCount: number;
  activeDrawer: 'wish' | 'advent' | 'log' | null;
  onToggleDrawer: (drawer: 'wish' | 'advent' | 'log') => void;
  onToggleMute: () => void;
  onOpenMusicModal: () => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function TopBar({
  countdown,
  liveViewerCount,
  hasActiveWish,
  isMuted,
  isMusicPlaying,
  unlockedCount,
  activeDrawer,
  onToggleDrawer,
  onToggleMute,
  onOpenMusicModal,
}: TopBarProps) {
  return (
    <header className="pointer-events-auto relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-sky-200/14 bg-[#080E1C]/95 px-5 py-2.5 sm:px-7">
      {/* Zone 1: Aerospace Mission Control Brand Mark */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="font-display text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap sm:text-xl">
          North Star Control
        </span>
      </div>

      {/* Zone 2: Integrated Countdown + Live Viewers Placeholder */}
      <div className="flex flex-wrap items-center gap-4 text-sm whitespace-nowrap">
        {countdown.isFlightLive ? (
          <div className="flex items-center gap-3 font-mono text-xs sm:text-sm tabular-nums text-amber-200">
            <span className="font-sans font-semibold text-amber-300">
              Christmas Eve Live Flight
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-300">26 Global Sectors</span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5" aria-label="Countdown to Christmas Eve">
            <span className="hidden text-xs font-medium text-slate-400 xl:inline">
              Launch T-Minus
            </span>
            <div className="flex items-baseline gap-1 font-mono text-sm font-semibold tabular-nums text-amber-300 sm:text-base">
              <span>{pad2(countdown.days)}d</span>
              <span className="text-slate-500">:</span>
              <span>{pad2(countdown.hours)}h</span>
              <span className="text-slate-500">:</span>
              <span>{pad2(countdown.minutes)}m</span>
              <span className="text-slate-500">:</span>
              <span className="text-sky-300">{pad2(countdown.seconds)}s</span>
            </div>
          </div>
        )}

        <span aria-hidden="true" className="hidden text-slate-600 sm:inline">·</span>

        {/* Placeholder Live Viewer Count */}
        <div
          className="flex items-center gap-1.5 text-xs text-slate-300"
          title="Estimated active viewers tracking Santa (placeholder count)"
        >
          <Users className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          <span className="font-mono font-semibold tabular-nums text-slate-100">
            {liveViewerCount.toLocaleString()}
          </span>
          <span className="text-slate-400">tracking live</span>
        </div>
      </div>

      {/* Zone 3: Action Controls */}
      <nav className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onToggleDrawer('advent')}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            activeDrawer === 'advent'
              ? 'bg-sky-400/18 text-sky-200 border border-sky-300/30'
              : 'text-slate-200 hover:bg-white/6 border border-transparent'
          }`}
        >
          <Calendar className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span>Advent Traditions</span>
          <span className="hidden font-mono text-[11px] tabular-nums text-slate-400 sm:inline">
            {unlockedCount}/24
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleDrawer('log')}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            activeDrawer === 'log'
              ? 'bg-sky-400/18 text-sky-200 border border-sky-300/30'
              : 'text-slate-200 hover:bg-white/6 border border-transparent'
          }`}
        >
          <Compass className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          <span>Flight Log</span>
        </button>

        <button
          type="button"
          onClick={onOpenMusicModal}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            isMusicPlaying
              ? 'bg-amber-400/18 text-amber-200 border border-amber-300/35'
              : 'text-slate-200 hover:bg-white/6 border border-transparent'
          }`}
          title="Open Christmas Carols Jukebox"
        >
          <Music className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span>{isMusicPlaying ? 'Playing Carols' : 'Carols'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute flight chimes' : 'Mute flight chimes'}
          title={isMuted ? 'Unmute chimes' : 'Mute chimes'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200/15 text-slate-200 transition-colors hover:bg-white/8 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4 text-sky-300" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleDrawer('wish')}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            activeDrawer === 'wish'
              ? 'bg-amber-300 text-[#080E1C]'
              : 'bg-[#F5B942] text-[#080E1C] hover:bg-[#f7c660]'
          }`}
        >
          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{hasActiveWish ? 'My Wish ETA' : 'My Wish'}</span>
        </button>
      </nav>
    </header>
  );
}
