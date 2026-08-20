import Link from "next/link";
import Image from "next/image";
import { logout } from "@/app/login/actions";

export default function Header({
  showBack,
  backHref,
}: {
  showBack?: boolean;
  backHref?: string;
}) {
  return (
    <header className="w-full bg-surface border-b border-disabled px-4 h-16 flex items-center justify-between sticky top-0 z-50">
      <div className="min-w-[80px]">
        {showBack && (
          <Link
            href={backHref ?? "/details"}
            className="flex items-center gap-1 text-text-primary hover:text-primary transition-colors text-sm font-medium"
          >
            &larr; Back
          </Link>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Image src="/logo.jpg" alt="IVB Logo" width={32} height={32} className="rounded object-cover" />
        <span className="font-bold text-primary hidden sm:inline">
          Institute of Venture Building
        </span>
      </div>
      <form action={logout} className="min-w-[80px] flex justify-end">
        <button
          type="submit"
          className="text-sm text-text-muted hover:text-primary transition-colors"
        >
          Log out
        </button>
      </form>
    </header>
  );
}
