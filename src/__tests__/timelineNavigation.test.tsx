import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import TimelinePage from "@/app/timeline/page"
import EntryDetail from "@/components/EntryDetail"
import type { Event } from "@/models/Event"
import type { Memory } from "@/models/Memory"
import type { Person } from "@/models/Person"
import { getTimelineEntry } from "@/lib/db"

const router = vi.hoisted(() => ({ back: vi.fn(), replace: vi.fn(), push: vi.fn() }))
const auth = vi.hoisted(() => ({ user: { id: "owner" } as { id: string } | null, loading: false }))
vi.mock("next/navigation", () => ({ useRouter: () => router }))
vi.mock("@/components/AuthProvider", () => ({ useAuth: () => auth }))
vi.mock("@/components/MemoryComments", () => ({ default: () => <div>Comments</div> }))
vi.mock("@/components/MemoryReactions", () => ({ default: () => <div>Reactions</div> }))
const audit = { createdBy: "owner", createdAt: "2026-01-01" }
const person: Person = { ...audit, id: "p1", firstName: "Ada", lastName: "Lee", roleType: "family member" }
const event: Event = { ...audit, id: "e1", title: "Reunion", type: "memory", date: "2026-01-01", peopleIds: ["p1"] }
const memory: Memory = { ...audit, id: "m1", title: "Beach", date: "2026-02-02", peopleIds: [],
  imageUrls: ["/one.jpg", "/two.jpg"], audioUrl: "/waves.mp3" }
vi.mock("@/lib/db", () => ({
  listEvents: async () => [event], listMemories: async () => [memory],
  listPeople: async () => [person], listPeopleByIds: async (ids: string[]) => ids.length ? [person] : [],
  getTimelineEntry: vi.fn(),
}))

beforeEach(() => {
  auth.user = { id: "owner" }
  // jsdom does not implement the native dialog methods.
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(() => {
  cleanup()
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal")
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close")
  vi.clearAllMocks()
})

it("keeps entry, gallery and person targets independent even for memory-type events", async () => {
  render(<TimelinePage />)
  expect(await screen.findByRole("link", { name: "Reunion" })).toHaveAttribute("href", "/events/e1")
  expect(screen.getByRole("link", { name: "Ada Lee" })).toHaveAttribute("href", "/profile/p1")
  expect(screen.getByRole("link", { name: "Beach" })).toHaveAttribute("href", "/memories/m1")
  expect(screen.getByRole("link", { name: "View photos for Beach" })).toHaveAttribute("href", "/memories/m1?photo=1")
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "p1" } })
  expect(screen.queryByText("Beach")).toBeNull()
  expect(screen.getByText("Reunion")).toBeVisible()
})

it("renders a direct event page without a dialog", async () => {
  vi.mocked(getTimelineEntry).mockResolvedValueOnce(event)
  render(<EntryDetail collection="events" id="e1" />)
  expect(await screen.findByRole("heading", { name: "Reunion" })).toBeVisible()
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(screen.getByText("Ada Lee").closest("a")).toHaveAttribute("href", "/profile/p1")
  expect(screen.queryByText("Comments")).toBeNull()
})

it("cycles photos, closes only the gallery and returns through browser history", async () => {
  vi.mocked(getTimelineEntry).mockResolvedValueOnce(memory)
  render(<EntryDetail collection="memories" id="m1" modal openPhoto />)
  const gallery = await screen.findByRole("dialog", { name: "Photos for Beach" })
  fireEvent.click(within(gallery).getByLabelText("Next photo"))
  expect(within(gallery).getByRole("img")).toHaveAttribute("src", "/two.jpg")
  fireEvent.keyDown(within(gallery).getByLabelText("Next photo"), { key: "ArrowRight" })
  expect(within(gallery).getByRole("img")).toHaveAttribute("src", "/one.jpg")
  fireEvent.click(screen.getByLabelText("Close gallery"))
  expect(router.back).not.toHaveBeenCalled()
  expect(screen.getByText("Comments")).toBeVisible()
  expect(screen.getByText("Reactions")).toBeVisible()
  expect(screen.getByLabelText("Voice memory")).toHaveAttribute("src", "/waves.mp3")
  fireEvent.click(screen.getByLabelText("Close details"))
  expect(router.back).toHaveBeenCalledOnce()
})

it("handles a missing entry", async () => {
  vi.mocked(getTimelineEntry).mockResolvedValueOnce(null)
  render(<EntryDetail collection="events" id="gone" />)
  expect(await screen.findByRole("alert")).toHaveTextContent("unavailable")
})

it("preserves a shared destination without loading family data before login", () => {
  auth.user = null
  render(<EntryDetail collection="memories" id="m1" />)
  expect(router.replace).toHaveBeenCalledWith("/login?next=%2Fmemories%2Fm1")
  expect(getTimelineEntry).not.toHaveBeenCalled()
})
