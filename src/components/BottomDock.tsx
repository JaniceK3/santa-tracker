import { Camera, ChevronDown, ChevronUp } from 'lucide-react';
import { LiveFlightTelemetry } from '../data/flightRoute';
import { computeWishEta, SantaWish } from '../data/wishMatcher';
import { CameraMode } from './GlobeViewport';

interface BottomDockProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  telemetry: LiveFlightTelemetry;
  cameraMode: CameraMode;
  wish: SantaWish | null;
  isChristmasEveLive: boolean;
  onChangeCameraMode: (mode: CameraMode) => void;
  onOpenWishDrawer: () => void;
  onOpenPhotobooth: () => void;
}

export function BottomDock({
  isCollapsed,
  onToggleCollapse,
  telemetry,
  cameraMode,
  wish,
  isChristmasEveLive,
  onChangeCameraMode,
  onOpenWishDrawer,
  onOpenPhotobooth,
}: BottomDockProps) {
  const wishEta = wish
    ? computeWishEta(wish, telemetry.progress, isChristmasEveLive)
    : null;

  return (
    <div
      className={`pointer-events-none fixed bottom-4 left-1/2 z-20 w-[min(860px,94vw)] -translate-x-1/2 transition-transform duration-300 ease-out ${
        isCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand Handle */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!isCollapsed}
          className="pointer-events-auto flex items-center gap-1.5 rounded-t-lg border border-b-0 border-sky-300/18 bg-[#080E1C]/94 px-3.5 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-amber-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          {isCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>
      </div>

      {/* Main Dock Surface (Solid/Translucent RGBA, zero backdrop-filter over WebGL) */}
      <div className="pointer-events-auto rounded-xl border border-sky-300/18 bg-[#080E1C]/94 px-4 py-3 shadow-2xl sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Simultaneous Wish ETA or Autonomous Patrol Summary (No route controls) */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            {wish && wishEta ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenWishDrawer}
                  className="flex flex-wrap items-center gap-2 text-left hover:text-amber-200 cursor-pointer"
                >
                  <span className="font-medium text-amber-200">
                    {wish.deliveredAt
                      ? `Gift Delivered for ${wish.name}`
                      : `Wish for ${wish.name}`}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-slate-300">{wish.destination}</span>
                  {!wish.deliveredAt && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono tabular-nums font-semibold text-amber-300">
                        ETA {wishEta.etaLabel}
                      </span>
                    </>
                  )}
                </button>
                {wish.deliveredAt && (
                  <button
                    type="button"
                    onClick={onOpenPhotobooth}
                    className="flex items-center gap-1.5 rounded-md bg-[#F5B942] px-2.5 py-1 text-xs font-semibold text-[#080E1C] transition-colors hover:bg-[#f7c660] whitespace-nowrap cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Take a Picture</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <span className="font-medium text-amber-200">
                  Next Stop: {telemetry.nextStop.city}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <button
                  type="button"
                  onClick={onOpenWishDrawer}
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200 cursor-pointer"
                >
                  Add Destination & Gift Wish
                </button>
              </>
            )}
          </div>

          {/* Camera Mode Segmented Control */}
          <div className="flex items-center gap-1 rounded-lg bg-white/5 p-0.5">
            {(
              [
                { id: 'follow', label: 'Follow Sleigh' },
                { id: 'free', label: 'Free Globe' },
                { id: 'north-pole', label: 'North Pole' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeCameraMode(preset.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  cameraMode === preset.id
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
