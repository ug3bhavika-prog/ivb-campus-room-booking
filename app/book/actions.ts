"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sendBookingConfirmationEmail } from "@/lib/gmail";
import {
  getBookingWindow,
  formatDateLabel,
  formatTimeRange,
  formatShortWeekday,
  formatDayNumber,
  formatTime,
} from "@/lib/time";

export interface Room {
  id: string;
  name: string;
}

export interface SlotView {
  startIso: string;
  label: string;
  status: "available" | "occupied" | "past";
}

export interface DayView {
  key: string;
  weekday: string;
  dayNumber: string;
  slots: SlotView[];
}

export async function getRooms(): Promise<Room[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("rooms").select("id, name").order("name");
  if (error) {
    console.error("getRooms error", error);
    return [];
  }
  return data ?? [];
}

export async function getRoom(roomId: string): Promise<Room | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select("id, name")
    .eq("id", roomId)
    .single();
  if (error || !data) return null;
  return data;
}

export async function getAvailableSlots(roomId: string): Promise<DayView[]> {
  const supabase = await createClient();
  const days = getBookingWindow();
  const rangeStart = days[0].slots[0].startUtc;
  const lastDay = days[days.length - 1];
  const rangeEnd = lastDay.slots[lastDay.slots.length - 1].endUtc;

  const { data: taken, error } = await supabase
    .from("taken_slots")
    .select("slot_start")
    .eq("room_id", roomId)
    .gte("slot_start", rangeStart.toISOString())
    .lt("slot_start", rangeEnd.toISOString());

  if (error) {
    console.error("getAvailableSlots error", error);
  }

  const takenTimes = new Set(
    (taken ?? []).map((row) => new Date(row.slot_start as string).getTime())
  );
  const now = Date.now();

  return days.map((day) => {
    const anchor = day.slots[0].startUtc;
    return {
      key: day.key,
      weekday: formatShortWeekday(anchor),
      dayNumber: formatDayNumber(anchor),
      slots: day.slots.map((slot) => {
        let status: SlotView["status"] = "available";
        if (slot.startUtc.getTime() < now) status = "past";
        else if (takenTimes.has(slot.startUtc.getTime())) status = "occupied";
        return {
          startIso: slot.startUtc.toISOString(),
          label: formatTime(slot.startUtc),
          status,
        };
      }),
    };
  });
}

export type BookingResult =
  | { ok: true }
  | {
      ok: false;
      code: "SLOT_TAKEN" | "ACTIVE_BOOKING" | "NOT_AUTHENTICATED" | "UNKNOWN";
      message: string;
    };

export async function createBooking(
  roomId: string,
  slotStartIso: string
): Promise<BookingResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return {
      ok: false,
      code: "NOT_AUTHENTICATED",
      message: "Your session expired. Please log in again.",
    };
  }

  const studentName =
    (user.user_metadata?.name as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email;
  const studentEmail = user.email;

  // Fast pre-check for a friendly message. The DB trigger is the real
  // source of truth (it also covers the same email across two accounts).
  const { data: existing } = await supabase
    .from("bookings")
    .select("id")
    .eq("status", "confirmed")
    .gt("slot_end", new Date().toISOString())
    .limit(1);

  if (existing && existing.length > 0) {
    return {
      ok: false,
      code: "ACTIVE_BOOKING",
      message:
        "You already have an upcoming booking. You can book again once that time has passed.",
    };
  }

  const slotStart = new Date(slotStartIso);
  const slotEnd = new Date(slotStart.getTime() + 30 * 60_000);

  const { error } = await supabase.from("bookings").insert({
    user_id: user.id,
    room_id: roomId,
    student_name: studentName,
    student_email: studentEmail,
    slot_start: slotStart.toISOString(),
    slot_end: slotEnd.toISOString(),
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        code: "SLOT_TAKEN",
        message: "That slot was just taken by someone else. Please pick another.",
      };
    }
    if (error.message?.includes("ACTIVE_BOOKING_EXISTS")) {
      return {
        ok: false,
        code: "ACTIVE_BOOKING",
        message:
          "You already have an upcoming booking. You can book again once that time has passed.",
      };
    }
    console.error("createBooking error", error);
    return {
      ok: false,
      code: "UNKNOWN",
      message: "Something went wrong. Please try again.",
    };
  }

  const room = await getRoom(roomId);
  const dateLabel = formatDateLabel(slotStart);
  const timeLabel = formatTimeRange(slotStart, slotEnd);

  // Sent synchronously; failures are logged but never roll back the booking.
  await sendBookingConfirmationEmail({
    to: studentEmail,
    studentName,
    roomName: room?.name ?? "Room",
    dateLabel,
    timeLabel,
  });

  const params = new URLSearchParams({
    room: room?.name ?? "",
    date: dateLabel,
    time: timeLabel,
    email: studentEmail,
  });
  redirect(`/confirmation?${params.toString()}`);
}
