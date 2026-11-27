import { Camera, CheckCircle2, Gift, MapPin, Pencil, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  computeWishEta,
  matchDestinationToRoute,
  QUICK_DESTINATIONS,
  SantaWish,
} from '../data/wishMatcher';

interface MyWishDrawerProps {
  isOpen: boolean;
  wish: SantaWish | null;
  currentProgress: number;
  isChristmasEveLive: boolean;
  onSaveWish: (wish: SantaWish) => void;
  onClearWish: () => void;
  onOpenPhotobooth: () => void;
  onClose: () => void;
}

export function MyWishDrawer({
  isOpen,
  wish,
  currentProgress,
  isChristmasEveLive,
  onSaveWish,
  onClearWish,
  onOpenPhotobooth,
  onClose,
}: MyWishDrawerProps) {
  const [name, setName] = useState(wish?.name ?? '');
  const [destination, setDestination] = useState(wish?.destination ?? '');
  const [gift, setGift] = useState(wish?.gift ?? '');
  const [isEditing, setIsEditing] = useState(!wish);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (wish) {
      setName(wish.name);
      setDestination(wish.destination);
      setGift(wish.gift);
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  }, [wish]);

  if (!isOpen) return null;

  const liveMatchPreview = destination.trim()
    ? matchDestinationToRoute(destination)
    : null;

  const etaStatus = wish
    ? computeWishEta(wish, currentProgress, isChristmasEveLive)
    : null;

  const isDelivered = Boolean(wish?.deliveredAt);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanDest = destination.trim();
    const cleanGift = gift.trim();

    if (!cleanName || !cleanDest || !cleanGift) {
      setError('Please enter your name, destination, and Christmas gift.');
      return;
    }

    const matched = matchDestinationToRoute(cleanDest);
    setError(null);
    onSaveWish({
      name: cleanName,
      destination: cleanDest,
      gift: cleanGift,
      matchedStopId: matched.stop.id,
      matchedRegionLabel: matched.regionLabel,
      targetProgress: matched.stop.progress,
      createdAt: Date.now(),
    });
    setIsEditing(false);
  };

  return (
    <aside
      aria-label="My Christmas Wish and Delivery ETA"
      className="pointer-events-auto fixed top-[57px] right-0 bottom-0 z-30 flex w-full max-w-[430px] flex-col border-l border-sky-300/18 bg-[#080E1C] shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-amber-50">
            My Christmas Wish
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Track your personalized delivery ETA simultaneously with Santa’s patrol
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close My Wish drawer"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Body */}
      <div className="twilight-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {wish && !isEditing && etaStatus ? (
          <div className="space-y-5">
            {/* Live Personalized ETA Card */}
            <section className="rounded-xl border border-sky-300/20 bg-[#0C1529] p-5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="font-medium text-amber-300">
                  {isDelivered ? 'Gift Received · Delivered by Santa' : etaStatus.statusLabel}
                </span>
                <span className="font-mono tabular-nums text-slate-300">
                  {isDelivered ? '100%' : `${etaStatus.progressPercent}%`}
                </span>
              </div>

              <h3 className="mt-2 font-display text-2xl font-semibold text-amber-50">
                {wish.name}
              </h3>

              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span>{wish.destination}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-slate-400">
                  Matched corridor: {wish.matchedRegionLabel}
                </span>
              </div>

              <div className="mt-4 rounded-lg border border-white/10 bg-[#080E1C] p-4">
                <div className="text-xs text-slate-400">Gift Request</div>
                <div className="mt-1 flex items-center gap-2 text-sm font-medium text-amber-100">
                  <Gift className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <span>{wish.gift}</span>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-white/8 pt-3">
                  <span className="text-xs text-slate-400">
                    {isDelivered ? 'Delivery Status' : 'Estimated Sleigh Pass'}
                  </span>
                  {isDelivered ? (
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Delivered</span>
                    </span>
                  ) : (
                    <span className="font-mono text-lg font-semibold tabular-nums text-amber-300">
                      {etaStatus.etaLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Unlocked Photobooth CTA */}
              {isDelivered ? (
                <div className="mt-4 rounded-xl border border-amber-300/35 bg-amber-400/12 p-4">
                  <div className="text-xs font-semibold text-amber-200">
                    Santa Reached Your Location!
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Your gift has arrived. Capture a commemorative portrait with Santa Claus in the photobooth!
                  </p>
                  <button
                    type="button"
                    onClick={onOpenPhotobooth}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#F5B942] px-4 py-2.5 text-xs font-semibold text-[#080E1C] transition-colors hover:bg-[#f7c660] cursor-pointer"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Take a Picture with Santa</span>
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Santa’s global route runs autonomously without manual detours. Once Santa reaches your regional corridor and delivers your gift, the Santa Photobooth unlocks here!
                </p>
              )}

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/6 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Wish</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearWish();
                    setName('');
                    setDestination('');
                    setGift('');
                    setIsEditing(true);
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/6 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </section>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="wish-name"
                className="block text-xs font-medium text-slate-300"
              >
                Recipient Name
              </label>
              <input
                id="wish-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Maya Lin"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0C1529] px-3.5 py-2.5 text-sm text-amber-50 placeholder-slate-500 focus:border-amber-300/60 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="wish-destination"
                className="block text-xs font-medium text-slate-300"
              >
                Destination (City or Country)
              </label>
              <input
                id="wish-destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Tokyo, Japan or Toronto"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0C1529] px-3.5 py-2.5 text-sm text-amber-50 placeholder-slate-500 focus:border-amber-300/60 focus:outline-none"
              />
              {liveMatchPreview && (
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-amber-200/85">
                  <MapPin className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
                  <span>
                    Corridor match: {liveMatchPreview.stop.city}, {liveMatchPreview.stop.country}
                  </span>
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {QUICK_DESTINATIONS.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setDestination(city)}
                    className="rounded-md border border-white/10 bg-[#0C1529] px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200 cursor-pointer"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="wish-gift"
                className="block text-xs font-medium text-slate-300"
              >
                Gift for Christmas
              </label>
              <input
                id="wish-gift"
                type="text"
                value={gift}
                onChange={(e) => setGift(e.target.value)}
                placeholder="e.g., Astronomy telescope and star atlas"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0C1529] px-3.5 py-2.5 text-sm text-amber-50 placeholder-slate-500 focus:border-amber-300/60 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-[#F5B942] px-4 py-2.5 text-xs font-semibold text-[#080E1C] transition-colors hover:bg-[#f7c660] cursor-pointer"
              >
                Calculate Live Delivery ETA
              </button>
              {wish && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-lg border border-white/12 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/6 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </aside>
  );
}
