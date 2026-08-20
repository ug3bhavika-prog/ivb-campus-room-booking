import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircleIcon } from "@/components/icons";

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; date?: string; time?: string; email?: string }>;
}) {
  const { room, date, time, email } = await searchParams;
  if (!room || !date || !time || !email) redirect("/details");

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface rounded-xl border border-disabled shadow-sm p-8 flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-success" />
        <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mb-4">
          <CheckCircleIcon className="w-12 h-12 text-success" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">Booking Confirmed!</h1>
        <p className="text-text-muted mb-6">
          A confirmation email has been sent to{" "}
          <strong className="text-text-primary">{email}</strong>.
        </p>

        <div className="w-full bg-background border border-disabled rounded-lg p-4 mb-6 text-left">
          <div className="mb-3 pb-3 border-b border-disabled">
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Room</p>
            <p className="text-lg font-semibold text-text-primary">{room}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Date</p>
              <p className="text-text-primary font-medium">{date}</p>
            </div>
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Time (IST)</p>
              <p className="text-text-primary font-mono text-sm">{time}</p>
            </div>
          </div>
        </div>

        <div className="w-full flex flex-col gap-3">
          <Link
            href="/details"
            className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-hover transition-colors text-center"
          >
            Book Another Room
          </Link>
        </div>
      </div>
    </main>
  );
}
