import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import MemoriesPage from "@/app/memories/page"
import type { Memory } from "@/models/Memory"

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock("@/components/AuthProvider", () => ({
  useAuth: () => ({ user: { id: "owner" }, loading: false }),
}))
vi.mock("@/components/MemoryComments", () => ({ default: () => null }))
vi.mock("@/components/MemoryReactions", () => ({ default: () => null }))
vi.mock("@/lib/db", () => ({
  listMemories: async () => ({
    data: [{
      id: "m1", title: "Beach day", date: "2026-06-01", peopleIds: [],
      createdBy: "owner", createdAt: "2026-06-01",
    } satisfies Memory],
    total: 1,
  }),
}))

it("extends the open button over the collapsed card and releases the edit controls", async () => {
  render(<MemoriesPage />)
  const toggle = await screen.findByRole("button", { name: "Open Beach day" })
  expect(toggle).toHaveClass("after:inset-0")
  expect(toggle).toHaveAttribute("aria-expanded", "false")
  fireEvent.click(toggle)
  expect(toggle).not.toHaveClass("after:inset-0")
  expect(toggle).toHaveAttribute("aria-expanded", "true")
  fireEvent.click(screen.getByRole("button", { name: "Edit" }))
  expect(toggle).toBeDisabled()
})
