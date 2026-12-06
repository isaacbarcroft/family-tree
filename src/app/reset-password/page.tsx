"use client";

import {
  Suspense,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Button, Icon } from "@/components/ui";

import { parseRecoveryHash } from "@/utils/passwordRecovery"

function subscribeHash(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener("hashchange", callback)
  return () => window.removeEventListener("hashchange", callback)
}

function getHashSnapshot(): string {
  if (typeof window === "undefined") return ""
  return window.location.hash
}

// Only the browser can distinguish a missing fragment from a valid link.
function getHashServerSnapshot(): null {
  return null
}

function ResetPasswordContent() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const rawHash = useSyncExternalStore(subscribeHash, getHashSnapshot, getHashServerSnapshot)
  const parsed = useMemo(() => parseRecoveryHash(rawHash), [rawHash])
  const sessionReady = parsed.kind === "ok"
  const hashError = parsed.kind === "error" ? parsed.message : ""
  const error = submitError || hashError

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsed.kind !== "ok") return;
    setSubmitError("");
    if (password.length < 6) {
      setSubmitError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      setSubmitError("Passwords do not match");
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password,
      recoveryToken: parsed.session.access_token,
    }).catch(() => ({ error: { message: "Unable to reach Supabase. Please try again." } }));
    setLoading(false);
    if (updateError) {
      setSubmitError(updateError.message);
      return;
    }
    window.history.replaceState(window.history.state, "", "/reset-password");
    setSuccess(true);
    setTimeout(() => router.replace("/login"), 2000);
  };

  if (parsed.kind === "pending") {
    return <AuthCenter><p role="status">Checking reset link…</p></AuthCenter>;
  }

  if (success) {
    return (
      <AuthCenter>
        <div
          className="mb-4 flex justify-center"
        >
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full"
            style={{ background: "var(--sage-tint)", color: "var(--sage-deep)" }}
          >
            <Icon name="check" size={20} />
          </div>
        </div>
        <h1 className="display" style={{ fontSize: 26, margin: 0, fontWeight: 500 }}>
          Password updated
        </h1>
        <p
          className="mt-3"
          style={{ fontSize: 15, lineHeight: 1.6, color: "var(--ink-2)" }}
        >
          Your password has been reset. Sign in with your new password.
        </p>
      </AuthCenter>
    );
  }

  if (error && !sessionReady) {
    return (
      <AuthCenter>
        <h1 className="display" style={{ fontSize: 26, margin: 0, fontWeight: 500 }}>
          Reset failed
        </h1>
        <p
          className="mt-3"
          style={{ color: "var(--clay-deep)", fontSize: 15, lineHeight: 1.6 }}
        >
          {error}
        </p>
        <div className="mt-6">
          <Link href="/forgot-password" style={{ textDecoration: "none" }}>
            <Button variant="primary" icon="arrow">
              Request a new link
            </Button>
          </Link>
        </div>
      </AuthCenter>
    );
  }

  return (
    <div
      className="flex min-h-[80vh] items-center justify-center px-6"
      style={{ background: "var(--paper)" }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-lg p-8"
        style={{ background: "var(--paper-2)", border: "1px solid var(--hairline)" }}
      >
        <div className="text-center">
          <p className="eyebrow" style={{ marginBottom: 6 }}>
            New password
          </p>
          <h1 className="display" style={{ fontSize: 26, margin: 0, fontWeight: 500 }}>
            Set a new password
          </h1>
        </div>
        {error ? (
          <p className="text-center" style={{ color: "var(--clay-deep)", fontSize: 14 }}>
            {error}
          </p>
        ) : null}

        <input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          autoComplete="new-password"
          className="w-full rounded-md p-3"
          style={{
            background: "var(--paper)",
            color: "var(--ink)",
            border: "1px solid var(--hairline)",
            fontSize: 15,
          }}
        />
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
          className="w-full rounded-md p-3"
          style={{
            background: "var(--paper)",
            color: "var(--ink)",
            border: "1px solid var(--hairline)",
            fontSize: 15,
          }}
        />
        <Button
          type="submit"
          variant="primary"
          disabled={loading || !sessionReady}
          className="w-full"
        >
          {loading ? "Updating…" : "Update password"}
        </Button>
      </form>
    </div>
  );
}

function AuthCenter({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex min-h-[80vh] items-center justify-center px-6"
      style={{ background: "var(--paper)" }}
    >
      <div
        className="w-full max-w-sm rounded-lg p-10 text-center"
        style={{ background: "var(--paper-2)", border: "1px solid var(--hairline)" }}
      >
        {children}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div
          className="display-italic muted"
          style={{ textAlign: "center", padding: "96px 24px", fontSize: 18 }}
        >
          Loading…
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
