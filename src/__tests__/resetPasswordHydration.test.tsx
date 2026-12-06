import { act } from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, it, vi } from "vitest"
import ResetPasswordPage from "@/app/reset-password/page"

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }))

const token = `header.${btoa(JSON.stringify({ sub: "test" }))}.signature`

it.each([
  ["", "Request a new link"],
  ["#error=access_denied&error_code=otp_expired", "Request a new link"],
  [`#type=recovery&access_token=${token}`, "Set a new password"],
])("hydrates the reset page consistently for %s", async (hash, expected) => {
  const previous = window.location.href
  const container = document.createElement("div")
  const errors: unknown[] = []
  let root: Root | undefined
  try {
    window.history.replaceState(null, "", "/reset-password" + hash)
    container.innerHTML = renderToString(<ResetPasswordPage />)
    expect(container.textContent).toContain("Checking reset link")
    await act(async () => {
      root = hydrateRoot(container, <ResetPasswordPage />, {
        onRecoverableError: (error) => errors.push(error),
      })
    })
    expect(errors).toEqual([])
    expect(container.textContent).toContain(expected)
  } finally {
    await act(async () => root?.unmount())
    window.history.replaceState(null, "", previous)
  }
})
