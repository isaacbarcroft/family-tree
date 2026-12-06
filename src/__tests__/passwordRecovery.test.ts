import { afterEach, expect, it, vi } from "vitest"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

it("sends the reset destination in the query and uses only the recovery token for the password change", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co")
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test-key")
  const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({}))
  vi.stubGlobal("fetch", request)
  const { supabase } = await import("@/lib/supabase")
  const redirectTo = "http://127.0.0.1:3000/reset-password"
  const email = "test@example.com"
  await supabase.auth.resetPasswordForEmail(email, { redirectTo })
  expect(request).toHaveBeenCalledWith(
    "https://example.supabase.co/auth/v1/recover?redirect_to=" + encodeURIComponent(redirectTo),
    expect.objectContaining({ method: "POST", body: JSON.stringify({ email }) }),
  )
  await supabase.auth.updateUser({ password: "test-only", recoveryToken: "recovery" })
  expect(request).toHaveBeenLastCalledWith("https://example.supabase.co/auth/v1/user",
    expect.objectContaining({
      method: "PUT",
      headers: expect.objectContaining({ Authorization: "Bearer recovery" }),
    }),
  )
})
