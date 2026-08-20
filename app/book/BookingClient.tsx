"use client";

import { useMemo, useState, useTransition } from "react";
import { createBooking, type BookingResult, type DayView, type Room, type SlotView } from "./actions";

export default function BookingClient({
  room,
  initialDays,
}: {
  room: Room;
  initialDays: DayView[];
}) {
  const [days] = useState<DayView[]>(initialDays);
  const [activeDayKey, setActiveDayKey] = useState(days[0]?.key);
  const [selectedSlot, setSelectedSlot] = useState<SlotView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeDay = useMemo(
    () => days.find((d) => d.key === activeDayKey) ?? days[0],
    [days, activeDayKey]
  );

  function selectDay(key: string) {
    setActiveDayKey(key);
    setSelectedSlot(null);
    setError(null);
  }

  function selectSlot(slot: SlotView) {
    if (slot.status !== "available") return;
    setSelectedSlot(slot);
    setError(null);
  }

  function confirm() {
    if (!selectedSlot) return;
    setError(null);
    startTransition(async () => {
      const result: BookingResult = await createBooking(room.id, selectedSlot.startIso);
      if (!result.ok) {
        setError(result.message);
      }
      // On success the server action redirects to /confirmation.
    });
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-grow min-w-0">
        <div className="mb-6 border-b border-disabled pb-4">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
            Select Slot
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">{room.name}</h1>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold text-text-primary mb-3">Date</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day) => {
              const isActive = day.key === activeDayKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => selectDay(day.key)}
                  className={`shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-lg border transition-colors cursor-pointer ${
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-disabled bg-surface hover:border-text-muted"
                  }`}
                >
                  <span className="text-xs text-text-muted mb-1">{day.weekday}</span>
                  <span className="text-lg font-semibold text-text-primary">{day.dayNumber}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-text-primary">Time</h2>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span className="inline-block w-3 h-3 rounded-full bg-primary" /> Selected
              <span className="inline-block w-3 h-3 rounded-full bg-error/30 ml-3" /> Occupied
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 font-mono text-sm">
            {activeDay?.slots.map((slot) => {
              const isSelected = selectedSlot?.startIso === slot.startIso;
              const base = "rounded-lg h-12 flex items-center justify-center border transition-colors";
              let cls: string;
              if (slot.status === "past" || slot.status === "occupied") {
                cls = "bg-error/10 text-error border-error/30 line-through cursor-not-allowed opacity-70";
              } else if (isSelected) {
                cls = "bg-primary text-white border-primary font-bold shadow cursor-pointer";
              } else {
                cls = "bg-surface border-disabled text-text-primary hover:border-primary cursor-pointer";
              }
              return (
                <button
                  key={slot.startIso}
                  type="button"
                  disabled={slot.status !== "available"}
                  onClick={() => selectSlot(slot)}
                  className={`${base} ${cls}`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-80 shrink-0">
        <div className="bg-surface rounded-xl p-6 border border-disabled shadow-sm lg:sticky lg:top-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 border-b border-disabled pb-2">
            Summary
          </h3>
          <div className="flex flex-col gap-3 mb-6 text-sm">
            <Row label="Room" value={room.name} />
            <Row
              label="Date"
              value={activeDay ? `${activeDay.weekday}, ${activeDay.dayNumber}` : "—"}
            />
            <Row
              label="Time"
              value={selectedSlot ? selectedSlot.label : "Select a slot"}
              highlight={!!selectedSlot}
            />
            <Row label="Duration" value="30 mins" />
          </div>
          {error && <p className="text-error text-sm mb-4">{error}</p>}
          <button
            type="button"
            disabled={!selectedSlot || isPending}
            onClick={confirm}
            className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isPending ? "Confirming…" : "Confirm Booking"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-center gap-4">
      <span className="text-text-muted shrink-0">{label}</span>
      <span
        className={`text-right font-semibold ${highlight ? "text-primary" : "text-text-primary"}`}
      >
        {value}
      </span>
    </div>
  );
}
