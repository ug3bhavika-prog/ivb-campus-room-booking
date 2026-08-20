"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { login, signup, type AuthState } from "./actions";
import { createClient } from "@/lib/supabase/client";
import { GoogleIcon } from "@/components/icons";

const initialState: AuthState = {};

export default function LoginForm() {
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [loginState, loginAction, loginPending] = useActionState(login, initialState);
  const [signupState, signupAction, signupPending] = useActionState(signup, initialState);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  async function handleGoogle() {
    setGoogleLoading(true);
    setGoogleError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setGoogleLoading(false);
      setGoogleError(error.message);
    }
  }

  return (
    <div className="w-full max-w-md bg-surface rounded-lg border border-disabled shadow-sm p-8 flex flex-col items-center">
      <div className="mb-8 flex flex-col items-center">
        <Image
          src="/logo.jpg"
          alt="IVB Logo"
          width={64}
          height={64}
          className="rounded object-cover mb-2"
        />
        <h1 className="text-3xl font-bold text-primary text-center">IVB Campus</h1>
        <p className="text-text-muted text-center mt-1">Room Booking Portal</p>
      </div>

      <div className="w-full">
        <div className="flex border-b border-disabled mb-6">
          <button
            type="button"
            onClick={() => setTab("login")}
            className={`flex-1 py-3 text-sm font-semibold text-center border-b-2 transition-colors ${
              tab === "login"
                ? "text-primary border-primary"
                : "text-text-muted border-transparent hover:text-text-primary"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setTab("signup")}
            className={`flex-1 py-3 text-sm font-semibold text-center border-b-2 transition-colors ${
              tab === "signup"
                ? "text-primary border-primary"
                : "text-text-muted border-transparent hover:text-text-primary"
            }`}
          >
            Sign up
          </button>
        </div>

        {tab === "login" ? (
          <form action={loginAction} className="flex flex-col gap-4">
            <Field label="Email Address" name="email" type="email" placeholder="student@ivb.edu" />
            <Field label="Password" name="password" type="password" placeholder="••••••••" />
            {loginState?.error && <p className="text-error text-sm">{loginState.error}</p>}
            <button
              type="submit"
              disabled={loginPending}
              className="w-full mt-1 bg-primary text-white py-3 rounded font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
            >
              {loginPending ? "Logging in…" : "Log in"}
            </button>
          </form>
        ) : (
          <form action={signupAction} className="flex flex-col gap-4">
            <Field label="Full Name" name="name" type="text" placeholder="Jane Doe" />
            <Field label="Email Address" name="email" type="email" placeholder="student@ivb.edu" />
            <Field label="Password" name="password" type="password" placeholder="••••••••" />
            {signupState?.error && <p className="text-error text-sm">{signupState.error}</p>}
            {signupState?.success && <p className="text-success text-sm">{signupState.success}</p>}
            <button
              type="submit"
              disabled={signupPending}
              className="w-full mt-1 bg-primary text-white py-3 rounded font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
            >
              {signupPending ? "Creating account…" : "Create Account"}
            </button>
          </form>
        )}

        <div className="relative flex py-6 items-center w-full">
          <div className="flex-grow border-t border-disabled" />
          <span className="flex-shrink-0 mx-4 text-text-muted text-xs">Or</span>
          <div className="flex-grow border-t border-disabled" />
        </div>

        {googleError && <p className="text-error text-sm mb-3 text-center">{googleError}</p>}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="w-full bg-surface border border-disabled text-text-primary py-3 rounded font-semibold hover:bg-background transition-colors flex justify-center items-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
        >
          <GoogleIcon className="w-5 h-5" />
          {googleLoading ? "Redirecting…" : "Continue with Google"}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type,
  placeholder,
}: {
  label: string;
  name: string;
  type: string;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-xs font-semibold text-text-primary">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required
        className="w-full p-2.5 border border-disabled rounded text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-shadow"
      />
    </div>
  );
}
