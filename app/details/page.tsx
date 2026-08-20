import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRooms } from "@/app/book/actions";
import Header from "@/components/Header";
import DetailsForm from "./DetailsForm";

export default async function DetailsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const name =
    (user.user_metadata?.name as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    "Student";
  const email = user.email ?? "";
  const rooms = await getRooms();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-grow w-full max-w-3xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-1">Booking Details</h1>
          <p className="text-text-muted">
            Review your information and select a room for your session.
          </p>
        </div>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-text-primary border-b border-disabled pb-2 mb-4">
            Student Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ReadOnlyField label="Full Name" value={name} />
            <ReadOnlyField label="Email Address" value={email} mono />
          </div>
        </section>

        <DetailsForm rooms={rooms} />
      </main>
    </div>
  );
}

function ReadOnlyField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-muted mb-1">{label}</label>
      <div
        className={`bg-background border border-disabled rounded px-3 py-2.5 text-text-muted cursor-not-allowed ${
          mono ? "font-mono text-sm" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}
