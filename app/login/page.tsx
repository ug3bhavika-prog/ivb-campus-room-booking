import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/details");

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <LoginForm />
    </main>
  );
}
