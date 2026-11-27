import { Camera, MapPin, X } from 'lucide-react';
import { FlightStop } from '../data/flightRoute';
import { SantaWish } from '../data/wishMatcher';

interface ArrivalToastProps {
  stop: FlightStop | null;
  matchedWish?: SantaWish | null;
  onInspect: (stop: FlightStop) => void;
  onTakePicture?: () => void;
  onDismiss: () => void;
}

export function ArrivalToast({
  stop,
  matchedWish,
  onInspect,
  onTakePicture,
  onDismiss,
}: ArrivalToastProps) {
  if (!stop) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto fixed top-20 right-5 z-30 w-[min(350px,calc(100vw-2.5rem))] rounded-xl border border-sky-300/24 bg-[#080E1C]/95 p-4 shadow-2xl transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-300">
            <span className="font-semibold">
              {matchedWish ? 'Wish Delivery Window' : 'Sleigh Arrival'}
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="text-slate-300">{stop.region}</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-amber-50">
            {matchedWish
              ? `Passing ${matchedWish.destination}`
              : `${stop.city}, ${stop.country}`}
          </h3>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss arrival notification"
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
        {matchedWish
          ? `Santa is passing near ${stop.city} with “${matchedWish.gift}” scheduled for ${matchedWish.name}!`
          : `${stop.greeting} — ${stop.traditionNote}`}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2.5 text-xs">
        <span className="font-mono tabular-nums text-amber-200">
          {stop.cumulativeGifts.toLocaleString()} gifts
        </span>
        <div className="flex items-center gap-3">
          {matchedWish && onTakePicture && (
            <button
              type="button"
              onClick={onTakePicture}
              className="flex items-center gap-1.5 rounded-md bg-[#F5B942] px-2.5 py-1 text-xs font-semibold text-[#080E1C] transition-colors hover:bg-[#f7c660] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Take a Picture</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onInspect(stop)}
            className="flex items-center gap-1 font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Focus on Globe</span>
          </button>
        </div>
      </div>
    </div>
  );
}
