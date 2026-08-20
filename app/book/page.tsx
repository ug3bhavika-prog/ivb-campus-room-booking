import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRoom, getAvailableSlots } from "./actions";
import Header from "@/components/Header";
import BookingClient from "./BookingClient";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const { room: roomId } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!roomId) redirect("/details");

  const room = await getRoom(roomId);
  if (!room) redirect("/details");

  const days = await getAvailableSlots(roomId);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header showBack backHref="/details" />
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        <BookingClient room={room} initialDays={days} />
      </main>
    </div>
  );
}
