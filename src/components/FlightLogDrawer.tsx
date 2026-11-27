import { MapPin, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FLIGHT_STOPS, FlightStop } from '../data/flightRoute';

interface FlightLogDrawerProps {
  isOpen: boolean;
  isFlightActive: boolean;
  flightProgress: number;
  selectedStopId: string | null;
  onSelectStop: (stop: FlightStop) => void;
  onClose: () => void;
}

export function FlightLogDrawer({
  isOpen,
  isFlightActive,
  flightProgress,
  selectedStopId,
  onSelectStop,
  onClose,
}: FlightLogDrawerProps) {
  const [filter, setFilter] = useState<'all' | 'visited' | 'upcoming'>('all');
  const [query, setQuery] = useState('');

  const filteredStops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FLIGHT_STOPS.filter((stop) => {
      const visited = isFlightActive && flightProgress >= stop.progress;
      if (filter === 'visited' && !visited) return false;
      if (filter === 'upcoming' && visited) return false;
      if (!q) return true;
      return (
        stop.city.toLowerCase().includes(q) ||
        stop.country.toLowerCase().includes(q) ||
        stop.region.toLowerCase().includes(q)
      );
    });
  }, [filter, query, isFlightActive, flightProgress]);

  if (!isOpen) return null;

  const visitedCount = isFlightActive
    ? FLIGHT_STOPS.filter((s) => flightProgress >= s.progress).length
    : 0;

  return (
    <aside
      aria-label="Global Flight Log"
      className="pointer-events-auto fixed top-[57px] right-0 bottom-0 z-30 flex w-full max-w-[430px] flex-col border-l border-amber-200/14 bg-[#0B1324] shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-amber-50">
            Global Flight Log
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {isFlightActive
              ? `${visitedCount} of ${FLIGHT_STOPS.length} stops reached along the route`
              : `${FLIGHT_STOPS.length} scheduled midnight waypoints worldwide`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Flight Log"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Filter & Search Controls */}
      <div className="space-y-3 border-b border-white/8 bg-[#0E1830] px-6 py-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter city, country, or region..."
            className="w-full rounded-lg border border-white/10 bg-[#0B1324] py-2 pr-3 pl-8 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-300/45 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0B1324] p-1">
          {(
            [
              { id: 'all', label: 'All Waypoints' },
              { id: 'visited', label: 'Visited' },
              { id: 'upcoming', label: 'Upcoming' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-amber-400/20 text-amber-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Waypoint List */}
      <div className="twilight-scroll flex-1 overflow-y-auto divide-y divide-white/6 px-6 py-2">
        {filteredStops.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No matching waypoints found for this filter.
          </div>
        ) : (
          filteredStops.map((stop) => {
            const visited = isFlightActive && flightProgress >= stop.progress;
            const isSelected = selectedStopId === stop.id;

            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => onSelectStop(stop)}
                className={`w-full py-3.5 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-amber-400/8 -mx-3 px-3 rounded-lg' : 'hover:bg-white/3 -mx-3 px-3 rounded-lg'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className={visited ? 'font-medium text-amber-300' : 'text-slate-400'}>
                        {visited ? 'Delivered' : 'Scheduled'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.region}</span>
                    </div>
                    <div className="mt-0.5 font-display text-base font-semibold text-amber-50">
                      {stop.city}, {stop.country}
                    </div>
                  </div>
                  <MapPin
                    className={`mt-1 h-4 w-4 shrink-0 ${
                      isSelected ? 'text-[#D94848]' : visited ? 'text-amber-300' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {stop.traditionNote}
                </p>
                <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-400">
                  <span>{Math.round(stop.progress * 100)}% route</span>
                  <span aria-hidden="true">·</span>
                  <span>{stop.cumulativeGifts.toLocaleString()} gifts</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
