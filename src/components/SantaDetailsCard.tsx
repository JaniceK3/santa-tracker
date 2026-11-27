import { formatCoordinates, LiveFlightTelemetry } from '../data/flightRoute';

interface SantaDetailsCardProps {
  telemetry: LiveFlightTelemetry;
  isChristmasEveLive: boolean;
}

function getCardinalLabel(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export function SantaDetailsCard({
  telemetry,
  isChristmasEveLive,
}: SantaDetailsCardProps) {
  const speedRatio = Math.min(1, Math.max(0.15, (telemetry.speedKmh - 4200) / 2200));
  const altRatio = Math.min(1, Math.max(0.2, (telemetry.altitudeKm - 360) / 220));

  return (
    <section
      aria-label="Santa Flight Telemetry"
      className="pointer-events-auto fixed top-20 left-5 z-20 w-[min(336px,calc(100vw-2.5rem))] rounded-xl border border-sky-300/18 bg-[#080E1C]/94 p-4 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sky-200/10 pb-2.5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-100">
            Santa Details
          </h2>
          <p className="text-[11px] text-sky-300/85">
            {isChristmasEveLive ? 'Active Christmas Eve Telemetry' : 'Autonomous Flight Telemetry'}
          </p>
        </div>

        {/* SVG Aerospace Heading Compass Gauge */}
        <div className="flex items-center gap-2.5" title={`Heading ${telemetry.headingDeg}°`}>
          <div className="text-right font-mono tabular-nums">
            <div className="text-[10px] text-slate-400">HDG</div>
            <div className="text-xs font-semibold text-amber-300">
              {String(telemetry.headingDeg).padStart(3, '0')}° {getCardinalLabel(telemetry.headingDeg)}
            </div>
          </div>
          <svg
            width="38"
            height="38"
            viewBox="0 0 38 38"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle
              cx="19"
              cy="19"
              r="17"
              fill="#0B1426"
              stroke="rgba(148, 184, 255, 0.25)"
              strokeWidth="1.2"
            />
            <circle
              cx="19"
              cy="19"
              r="12"
              fill="none"
              stroke="rgba(148, 184, 255, 0.12)"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
            <text x="19" y="7" textAnchor="middle" fill="#94a3b8" fontSize="5" fontFamily="monospace">
              N
            </text>
            <g transform={`rotate(${telemetry.headingDeg} 19 19)`}>
              <polygon points="19,6 21.8,19 19,16.5 16.2,19" fill="#F5B942" />
              <polygon points="19,32 21.2,19 19,21 16.8,19" fill="#475569" />
            </g>
            <circle cx="19" cy="19" r="2" fill="#e2e8f0" />
          </svg>
        </div>
      </div>

      {/* Primary Speed & Altitude Flight Gauges */}
      <div className="mt-3 grid grid-cols-2 gap-3 border-b border-sky-200/10 pb-3">
        <div className="rounded-lg border border-sky-200/10 bg-[#0B1426] p-2.5">
          <div className="flex items-baseline justify-between text-[10px] text-slate-400">
            <span>AIRSPEED</span>
            <span className="font-mono text-sky-300">MACH {telemetry.mach}</span>
          </div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
            {telemetry.speedKmh.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">km/h</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${Math.round(speedRatio * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-sky-200/10 bg-[#0B1426] p-2.5">
          <div className="flex items-baseline justify-between text-[10px] text-slate-400">
            <span>ALTITUDE</span>
            <span className="font-mono text-amber-300">ORBIT</span>
          </div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
            {telemetry.altitudeKm.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">km</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${Math.round(altRatio * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Location, Coordinates & Gifts Given */}
      <dl className="mt-3 space-y-2 text-xs">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-slate-400 shrink-0">Location</dt>
          <dd className="text-right font-medium text-slate-100 truncate">
            {telemetry.currentStop.city} to {telemetry.nextStop.city}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-slate-400 shrink-0">Sector</dt>
          <dd className="text-right text-slate-300 truncate">
            {telemetry.nextStop.region}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-slate-400 shrink-0">Coordinates</dt>
          <dd className="text-right font-mono tabular-nums text-sky-200">
            {formatCoordinates(telemetry.lat, telemetry.lng)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 border-t border-sky-200/10 pt-2.5">
          <dt className="text-slate-400 shrink-0">Gifts Given</dt>
          <dd className="text-right font-mono text-sm font-semibold tabular-nums text-amber-300">
            {telemetry.giftsDelivered.toLocaleString()}
          </dd>
        </div>
      </dl>
    </section>
  );
}
