"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Room } from "@/app/book/actions";

export default function DetailsForm({ rooms }: { rooms: Room[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const router = useRouter();

  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-disabled pb-2 mb-4">
        <h2 className="text-xl font-semibold text-text-primary">Select a Room</h2>
        <span className="text-xs text-text-muted">Required</span>
      </div>

      {rooms.length === 0 ? (
        <p className="text-text-muted text-sm">No rooms are available right now.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rooms.map((room) => {
            const isSelected = selected === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelected(room.id)}
                className={`relative bg-surface border rounded-xl p-6 text-left transition-colors min-h-[120px] flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? "border-primary shadow-[0_4px_12px_rgba(20,184,166,0.15)]"
                    : "border-disabled hover:border-text-muted"
                }`}
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-text-primary">{room.name}</h3>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white text-xs">
                      ✓
                    </span>
                  )}
                </div>
                <div className="mt-4 text-xs text-primary bg-primary/10 inline-block px-2 py-1 rounded self-start">
                  Available
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-end pt-6 mt-6 border-t border-disabled">
        <button
          type="button"
          disabled={!selected}
          onClick={() => selected && router.push(`/book?room=${selected}`)}
          className={`px-8 py-3 rounded font-semibold transition-colors flex items-center gap-2 ${
            selected
              ? "bg-primary text-white hover:bg-primary-hover cursor-pointer"
              : "bg-disabled text-text-muted cursor-not-allowed"
          }`}
        >
          Continue &rarr;
        </button>
      </div>
    </section>
  );
}
