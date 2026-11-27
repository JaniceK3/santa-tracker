import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdventDrawer } from './components/AdventDrawer';
import { ArrivalToast } from './components/ArrivalToast';
import { BottomDock } from './components/BottomDock';
import { CityInspectorCard } from './components/CityInspectorCard';
import { FlightLogDrawer } from './components/FlightLogDrawer';
import { CameraMode, FlyToTarget, GlobeViewport } from './components/GlobeViewport';
import { MusicModal } from './components/MusicModal';
import { MyWishDrawer } from './components/MyWishDrawer';
import { PhotoboothModal } from './components/PhotoboothModal';
import { SantaDetailsCard } from './components/SantaDetailsCard';
import { TopBar } from './components/TopBar';
import {
  AUTONOMOUS_CIRCUIT_SECONDS,
  computeFlightTelemetry,
  FLIGHT_STOPS,
  FlightStop,
  getChristmasEveCountdown,
} from './data/flightRoute';
import { SantaWish } from './data/wishMatcher';
import { soundEngine } from './utils/soundEngine';

const STORAGE_UNLOCKED_KEY = 'north_star_unlocked_days_v1';
const STORAGE_MUTED_KEY = 'north_star_sound_muted_v1';
const STORAGE_WISH_KEY = 'north_star_santa_wish_v1';

function loadUnlockedDays(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_UNLOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function loadMutedState(): boolean {
  try {
    return localStorage.getItem(STORAGE_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSavedWish(): SantaWish | null {
  try {
    const raw = localStorage.getItem(STORAGE_WISH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SantaWish;
    if (
      parsed &&
      typeof parsed.name === 'string' &&
      typeof parsed.destination === 'string' &&
      typeof parsed.gift === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  // Start autonomous patrol at a scenic mid-Pacific/Asia approach (~0.18) and loop continuously
  const [patrolProgress, setPatrolProgress] = useState(0.18);

  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [flyToTarget, setFlyToTarget] = useState<FlyToTarget | null>(null);
  const flyNonceRef = useRef(0);

  const [activeDrawer, setActiveDrawer] = useState<'wish' | 'advent' | 'log' | null>(null);
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [isPhotoboothOpen, setIsPhotoboothOpen] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(
    () => soundEngine.getMusicState().isPlaying
  );
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);

  const [unlockedDays, setUnlockedDays] = useState<number[]>(loadUnlockedDays);
  const [previewAllDays, setPreviewAllDays] = useState(false);
  const [wish, setWish] = useState<SantaWish | null>(loadSavedWish);
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    const m = loadMutedState();
    soundEngine.setMuted(m);
    return m;
  });

  const [selectedStop, setSelectedStop] = useState<FlightStop | null>(null);
  const [liveViewerCount, setLiveViewerCount] = useState<number>(1428);
  const [arrivalToast, setArrivalToast] = useState<{
    stop: FlightStop;
    matchedWish: SantaWish | null;
  } | null>(null);
  const lastNotifiedStopIdxRef = useRef<number>(-1);
  const toastTimerRef = useRef<number | null>(null);

  // Sync music playing & mute state when controlled from MusicModal
  useEffect(() => {
    return soundEngine.subscribeMusic((state) => {
      setIsMusicPlaying(state.isPlaying);
      setIsMuted(soundEngine.isMuted());
    });
  }, []);

  // Real-time 1-second clock tick for Christmas Eve Countdown
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Subtle realistic drift on placeholder live viewer count
  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveViewerCount((prev) => {
        const delta = Math.floor(Math.random() * 7) - 3; // -3 to +3
        return Math.max(1280, Math.min(1890, prev + delta));
      });
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const countdown = useMemo(() => getChristmasEveCountdown(now), [now]);
  const activeProgress = countdown.isFlightLive ? countdown.liveFlightProgress : patrolProgress;

  // Continuous autonomous flight loop on page load (zero manual route control)
  useEffect(() => {
    if (countdown.isFlightLive) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (ts: number) => {
      const dt = Math.min((ts - lastTime) / 1000, 0.1);
      lastTime = ts;

      setPatrolProgress((prev) => {
        const next = prev + dt / AUTONOMOUS_CIRCUIT_SECONDS;
        return next >= 1 ? next - 1 : next;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [countdown.isFlightLive]);

  const telemetry = useMemo(() => computeFlightTelemetry(activeProgress), [activeProgress]);

  // Trigger in-app arrival toast, chime, and gift delivery unlock
  useEffect(() => {
    let reachedIdx = 0;
    for (let i = 0; i < FLIGHT_STOPS.length; i++) {
      if (activeProgress >= FLIGHT_STOPS[i].progress) {
        reachedIdx = i;
      }
    }

    if (reachedIdx !== lastNotifiedStopIdxRef.current) {
      const prevIdx = lastNotifiedStopIdxRef.current;
      lastNotifiedStopIdxRef.current = reachedIdx;

      // Skip firing a toast on initial mount frame
      if (prevIdx !== -1) {
        const arrivedStop = FLIGHT_STOPS[reachedIdx];
        let matchedWish: SantaWish | null = null;

        if (wish && wish.matchedStopId === arrivedStop.id) {
          if (!wish.deliveredAt) {
            const deliveredWish: SantaWish = { ...wish, deliveredAt: Date.now() };
            setWish(deliveredWish);
            try {
              localStorage.setItem(STORAGE_WISH_KEY, JSON.stringify(deliveredWish));
            } catch {
              // ignore storage errors
            }
            matchedWish = deliveredWish;
          } else {
            matchedWish = wish;
          }
        }

        setArrivalToast({ stop: arrivedStop, matchedWish });
        soundEngine.playArrivalChime();

        if (toastTimerRef.current) {
          window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
          setArrivalToast(null);
        }, matchedWish ? 8500 : 5500);
      }
    }
  }, [activeProgress, wish]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Keyboard shortcut 'H' to collapse/expand bottom control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        setIsDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerFlyTo = useCallback((lat: number, lng: number) => {
    flyNonceRef.current += 1;
    setFlyToTarget({ lat, lng, nonce: flyNonceRef.current });
    setCameraMode('free');
  }, []);

  const handleToggleDrawer = useCallback((drawer: 'wish' | 'advent' | 'log') => {
    setActiveDrawer((prev) => (prev === drawer ? null : drawer));
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      try {
        localStorage.setItem(STORAGE_MUTED_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const handleUnlockDay = useCallback((day: number) => {
    soundEngine.playDoorUnlockChime();
    setUnlockedDays((prev) => {
      if (prev.includes(day)) return prev;
      const updated = [...prev, day].sort((a, b) => a - b);
      try {
        localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const handleSaveWish = useCallback((newWish: SantaWish) => {
    soundEngine.playDoorUnlockChime();
    setWish(newWish);
    try {
      localStorage.setItem(STORAGE_WISH_KEY, JSON.stringify(newWish));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleClearWish = useCallback(() => {
    setWish(null);
    try {
      localStorage.removeItem(STORAGE_WISH_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSelectStop = useCallback(
    (stop: FlightStop) => {
      setSelectedStop(stop);
      triggerFlyTo(stop.lat, stop.lng);
    },
    [triggerFlyTo]
  );

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#070D1B] text-[#F4F1EA]">
      {/* Top Bar */}
      <TopBar
        countdown={countdown}
        liveViewerCount={liveViewerCount}
        hasActiveWish={wish !== null}
        isMuted={isMuted}
        isMusicPlaying={isMusicPlaying}
        unlockedCount={unlockedDays.length}
        activeDrawer={activeDrawer}
        onToggleDrawer={handleToggleDrawer}
        onToggleMute={handleToggleMute}
        onOpenMusicModal={() => setIsMusicModalOpen(true)}
      />

      {/* Full-Viewport 3D Cozy Twilight Globe (Autonomous Continuous Flight) */}
      <main className="relative flex-1 overflow-hidden">
        <GlobeViewport
          isFlightActive={true}
          flightProgress={activeProgress}
          cameraMode={cameraMode}
          flyToTarget={flyToTarget}
          selectedStopId={selectedStop?.id ?? null}
          onSelectStop={handleSelectStop}
          onUserOrbitStart={() => setCameraMode('free')}
        />

        {/* Pinned Top-Left Santa Details Live Telemetry Card */}
        <SantaDetailsCard
          telemetry={telemetry}
          isChristmasEveLive={countdown.isFlightLive}
        />

        {/* Selected City Beacon Inspector (Lower-Left) */}
        <CityInspectorCard
          stop={selectedStop}
          isFlightActive={true}
          flightProgress={activeProgress}
          onSelectStop={handleSelectStop}
          onClose={() => setSelectedStop(null)}
        />

        {/* Real-time In-App Arrival & Wish Delivery Toast */}
        <ArrivalToast
          stop={arrivalToast?.stop ?? null}
          matchedWish={arrivalToast?.matchedWish ?? null}
          onInspect={handleSelectStop}
          onTakePicture={() => {
            setArrivalToast(null);
            setIsPhotoboothOpen(true);
          }}
          onDismiss={() => setArrivalToast(null)}
        />

        {/* Collapsible Bottom Camera & Wish ETA Dock (Zero Route Controls) */}
        <BottomDock
          isCollapsed={isDockCollapsed}
          onToggleCollapse={() => setIsDockCollapsed((p) => !p)}
          telemetry={telemetry}
          cameraMode={cameraMode}
          wish={wish}
          isChristmasEveLive={countdown.isFlightLive}
          onChangeCameraMode={setCameraMode}
          onOpenWishDrawer={() => setActiveDrawer('wish')}
          onOpenPhotobooth={() => setIsPhotoboothOpen(true)}
        />

        {/* Slide-over Drawers */}
        <MyWishDrawer
          isOpen={activeDrawer === 'wish'}
          wish={wish}
          currentProgress={activeProgress}
          isChristmasEveLive={countdown.isFlightLive}
          onSaveWish={handleSaveWish}
          onClearWish={handleClearWish}
          onOpenPhotobooth={() => {
            setActiveDrawer(null);
            setIsPhotoboothOpen(true);
          }}
          onClose={() => setActiveDrawer(null)}
        />

        <AdventDrawer
          isOpen={activeDrawer === 'advent'}
          unlockedDays={unlockedDays}
          previewAllDays={previewAllDays}
          currentDate={now}
          onTogglePreviewAll={() => setPreviewAllDays((p) => !p)}
          onUnlockDay={handleUnlockDay}
          onFlyToLocation={triggerFlyTo}
          onClose={() => setActiveDrawer(null)}
        />

        <FlightLogDrawer
          isOpen={activeDrawer === 'log'}
          isFlightActive={true}
          flightProgress={activeProgress}
          selectedStopId={selectedStop?.id ?? null}
          onSelectStop={handleSelectStop}
          onClose={() => setActiveDrawer(null)}
        />

        {/* Christmas Carols Jukebox Modal */}
        <MusicModal
          isOpen={isMusicModalOpen}
          onClose={() => setIsMusicModalOpen(false)}
        />

        {/* Unlockable Santa Claus Photobooth Modal */}
        <PhotoboothModal
          isOpen={isPhotoboothOpen}
          wish={wish}
          onClose={() => setIsPhotoboothOpen(false)}
        />
      </main>
    </div>
  );
}
