"use client";

import { ArrowRight, Loader2, Lock } from "lucide-react";
import { useActionState } from "react";
import {
  loginAction,
  type LoginActionState,
} from "@/app/admin-login/actions";

interface LoginFormProps {
  initialError?: string;
}

const INITIAL_STATE: LoginActionState = {};

export function LoginForm({ initialError }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );

  const errorMessage = state?.error || initialError;

  return (
    <form action={formAction} className="space-y-6">
      {errorMessage ? (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-[6px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="space-y-2">
        <label
          htmlFor="admin-email"
          className="block text-xs font-medium uppercase tracking-[0.16em] text-secondary"
        >
          Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state?.email ?? ""}
          disabled={isPending}
          placeholder="you@example.com"
          className="min-h-[44px] w-full rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-2.5 text-sm text-primary placeholder:text-muted transition-colors focus:border-accent focus:outline-none disabled:opacity-60"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="admin-password"
          className="block text-xs font-medium uppercase tracking-[0.16em] text-secondary"
        >
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={isPending}
          placeholder="••••••••••••"
          className="min-h-[44px] w-full rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-2.5 text-sm text-primary placeholder:text-muted transition-colors focus:border-accent focus:outline-none disabled:opacity-60"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] bg-accent px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#e3ff73] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Signing in...</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
