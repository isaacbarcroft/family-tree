const INVALID_LINK_MESSAGE = "Invalid or expired reset link. Please request a new one."
const TOKEN_PARSE_FAILURE_MESSAGE = "Failed to process reset token. Please request a new link."

interface RecoverySession {
  access_token: string
  refresh_token: string | undefined
  user: { id: unknown; email: unknown }
}

type HashParseResult =
  | { kind: "pending" }
  | { kind: "error"; message: string }
  | { kind: "ok"; session: RecoverySession }

// Parse the recovery hash Supabase sends with the email link, e.g.
// `#access_token=...&type=recovery&refresh_token=...`. Pure function so it can
// run during render — no setState-in-effect cascade.
export function parseRecoveryHash(rawHash: string | null): HashParseResult {
  if (rawHash === null) return { kind: "pending" }

  const hash = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash
  if (!hash) return { kind: "error", message: INVALID_LINK_MESSAGE }

  const params = new URLSearchParams(hash)
  const accessToken = params.get("access_token")
  const refreshToken = params.get("refresh_token")
  const type = params.get("type")

  if (params.has("error") || type !== "recovery" || !accessToken) {
    return { kind: "error", message: INVALID_LINK_MESSAGE }
  }

  try {
    const payload = JSON.parse(atob(accessToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))
    return {
      kind: "ok",
      session: {
        access_token: accessToken,
        refresh_token: refreshToken || undefined,
        user: { id: payload.sub, email: payload.email },
      },
    }
  } catch {
    return { kind: "error", message: TOKEN_PARSE_FAILURE_MESSAGE }
  }
}

// Supabase may fall back to the site root if the redirect isn't allowlisted.
export function recoveryDestination(hash: string): string | null {
  const params = new URLSearchParams(hash.slice(1))
  if (params.get("error_code") === "otp_expired") return "/reset-password"
  if (params.get("type") === "recovery") return `/reset-password${hash}`
  return null
}
