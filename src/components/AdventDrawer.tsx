import { Check, Compass, Lock, X } from 'lucide-react';
import { useState } from 'react';
import {
  ADVENT_TRADITIONS,
  AdventTradition,
  WORKSHOP_WELCOME,
} from '../data/traditions';

interface AdventDrawerProps {
  isOpen: boolean;
  unlockedDays: number[];
  previewAllDays: boolean;
  currentDate: Date;
  onTogglePreviewAll: () => void;
  onUnlockDay: (day: number) => void;
  onFlyToLocation: (lat: number, lng: number) => void;
  onClose: () => void;
}

export function AdventDrawer({
  isOpen,
  unlockedDays,
  previewAllDays,
  currentDate,
  onTogglePreviewAll,
  onUnlockDay,
  onFlyToLocation,
  onClose,
}: AdventDrawerProps) {
  const [selectedDay, setSelectedDay] = useState<number>(0);

  if (!isOpen) return null;

  // Real December calendar unlock day (0 if before Dec 1)
  const month = currentDate.getMonth(); // 11 = December
  const dayOfMonth = currentDate.getDate();
  const maxCalendarDay = month === 11 ? Math.min(24, dayOfMonth) : 0;

  const activeTradition: AdventTradition =
    selectedDay === 0
      ? WORKSHOP_WELCOME
      : ADVENT_TRADITIONS.find((t) => t.day === selectedDay) ?? WORKSHOP_WELCOME;

  const isDoorAvailable = (day: number) => previewAllDays || day <= maxCalendarDay;

  const handleSelectDoor = (day: number) => {
    if (!isDoorAvailable(day)) return;
    if (!unlockedDays.includes(day)) {
      onUnlockDay(day);
    }
    setSelectedDay(day);
  };

  return (
    <aside
      aria-label="World Holiday Traditions Advent Calendar"
      className="pointer-events-auto fixed top-[57px] right-0 bottom-0 z-30 flex w-full max-w-[460px] flex-col border-l border-amber-200/14 bg-[#0B1324] shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-amber-50">
            World Holiday Traditions
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            24 daily cultural customs and fun facts leading to Christmas Eve
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Advent Traditions"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Preview Mode Control Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/8 bg-[#0E1830] px-6 py-2.5 text-xs">
        <span className="text-slate-300">
          {maxCalendarDay === 0
            ? 'Pre-December staging · Doors unlock Dec 1–24'
            : `December ${maxCalendarDay} · Doors 1–${maxCalendarDay} unlocked`}
        </span>
        <button
          type="button"
          onClick={onTogglePreviewAll}
          className={`rounded-md px-2.5 py-1 font-medium transition-colors whitespace-nowrap cursor-pointer ${
            previewAllDays
              ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
              : 'bg-white/6 text-slate-300 hover:bg-white/10'
          }`}
        >
          {previewAllDays ? 'Previewing All Days' : 'Preview All Days'}
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="twilight-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* Featured Cultural Story Card */}
        <section className="rounded-xl border border-amber-200/16 bg-[#101C36] p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-medium text-amber-300">{activeTradition.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeTradition.city}, {activeTradition.country}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeTradition.category}</span>
          </div>

          <h3 className="mt-2 font-display text-xl font-semibold text-amber-50">
            {activeTradition.traditionTitle}
          </h3>

          <p className="mt-1 text-xs font-medium text-amber-200/90">
            Local Greeting: “{activeTradition.greetingPhrase}”
          </p>

          <p className="mt-3 text-sm leading-relaxed text-slate-200">
            {activeTradition.summary}
          </p>

          <div className="mt-4 rounded-lg border border-white/8 bg-[#0B1324]/80 p-3.5">
            <div className="text-xs font-semibold text-amber-300">Festive Fun Fact</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {activeTradition.funFact}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tabular-nums text-slate-400">
              {activeTradition.lat.toFixed(2)}°, {activeTradition.lng.toFixed(2)}°
            </span>
            <button
              type="button"
              onClick={() => onFlyToLocation(activeTradition.lat, activeTradition.lng)}
              className="flex items-center gap-1.5 rounded-lg bg-[#F5B942] px-3.5 py-2 text-xs font-semibold text-[#081020] transition-colors hover:bg-[#f7c660] cursor-pointer whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fly to Location</span>
            </button>
          </div>
        </section>

        {/* Day 0 Briefing Button */}
        <div>
          <button
            type="button"
            onClick={() => setSelectedDay(0)}
            className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs transition-colors cursor-pointer ${
              selectedDay === 0
                ? 'border-amber-300/40 bg-amber-400/12 text-amber-100'
                : 'border-white/10 bg-[#0E1830] text-slate-300 hover:border-amber-200/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold">Day 0 · North Pole Workshop Welcome</span>
              <span className="text-amber-300">Active Briefing</span>
            </div>
          </button>
        </div>

        {/* 24-Day Grid */}
        <section>
          <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium text-slate-200">December 1 – 24 Doors</span>
            <span className="font-mono tabular-nums">{unlockedDays.length} of 24 opened</span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {ADVENT_TRADITIONS.map((item) => {
              const available = isDoorAvailable(item.day);
              const unlocked = unlockedDays.includes(item.day);
              const isSelected = selectedDay === item.day;

              return (
                <button
                  key={item.day}
                  type="button"
                  disabled={!available}
                  onClick={() => handleSelectDoor(item.day)}
                  className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition-colors min-h-[74px] ${
                    !available
                      ? 'border-white/6 bg-[#091020] text-slate-600 cursor-not-allowed'
                      : isSelected
                      ? 'border-amber-300 bg-amber-400/18 text-amber-50 cursor-pointer'
                      : unlocked
                      ? 'border-amber-200/25 bg-[#121F3B] text-amber-100 hover:border-amber-300/50 cursor-pointer'
                      : 'border-white/12 bg-[#101C36] text-slate-200 hover:border-amber-300/45 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {item.day}
                    </span>
                    {!available ? (
                      <Lock className="h-3 w-3 text-slate-600" aria-hidden="true" />
                    ) : unlocked ? (
                      <Check className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    ) : null}
                  </div>
                  <span className="mt-1 truncate text-[11px] text-slate-400">
                    {available ? item.country : 'Locked'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
