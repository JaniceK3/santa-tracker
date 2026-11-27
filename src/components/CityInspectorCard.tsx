import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FLIGHT_STOPS, FlightStop } from '../data/flightRoute';

interface CityInspectorCardProps {
  stop: FlightStop | null;
  isFlightActive: boolean;
  flightProgress: number;
  onSelectStop: (stop: FlightStop) => void;
  onClose: () => void;
}

export function CityInspectorCard({
  stop,
  isFlightActive,
  flightProgress,
  onSelectStop,
  onClose,
}: CityInspectorCardProps) {
  if (!stop) return null;

  const idx = FLIGHT_STOPS.findIndex((s) => s.id === stop.id);
  const prevStop = idx > 0 ? FLIGHT_STOPS[idx - 1] : null;
  const nextStop = idx >= 0 && idx < FLIGHT_STOPS.length - 1 ? FLIGHT_STOPS[idx + 1] : null;
  const visited = isFlightActive && flightProgress >= stop.progress;

  return (
    <div className="pointer-events-auto fixed bottom-24 left-5 z-20 w-[min(336px,calc(100vw-2.5rem))] rounded-xl border border-sky-300/18 bg-[#080E1C]/94 p-4 shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className={visited ? 'font-medium text-amber-300' : 'text-slate-300'}>
              {visited ? 'Visited Stop' : `Stop ${idx + 1} of ${FLIGHT_STOPS.length}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{stop.region}</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-amber-50">
            {stop.city}, {stop.country}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close city details"
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 text-xs font-medium text-amber-200">“{stop.greeting}”</p>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
        {stop.traditionNote}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5 text-[11px] font-mono tabular-nums text-slate-400">
        <span>
          {stop.lat.toFixed(1)}°, {stop.lng.toFixed(1)}°
        </span>
        <span className="text-amber-200">{stop.cumulativeGifts.toLocaleString()} gifts</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={!prevStop}
          onClick={() => prevStop && onSelectStop(prevStop)}
          className="flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:bg-white/6 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={!nextStop}
          onClick={() => nextStop && onSelectStop(nextStop)}
          className="flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:bg-white/6 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
