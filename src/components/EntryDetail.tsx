"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { getTimelineEntry, listPeopleByIds } from "@/lib/db"
import type { Event } from "@/models/Event"
import type { Memory } from "@/models/Memory"
import type { Person } from "@/models/Person"
import { formatDate } from "@/utils/dates"
import { toDisplayImageUrl } from "@/utils/imageUrl"
import ProtectedRoute from "./ProtectedRoute"
import MemoryComments from "./MemoryComments"
import MemoryReactions from "./MemoryReactions"
import AudioPlayer from "./AudioPlayer"
import { Chip, Icon, PhotoFrame } from "./ui"

interface EntryProps {
  collection: "events" | "memories"
  id: string
  openPhoto?: boolean
  modal?: boolean
}

function Dialog({ label, close, children, gallery = false }: {
  label: string
  close: () => void
  children: ReactNode
  gallery?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} aria-label={label}
      className={gallery ? "entry-gallery" : "entry-dialog"}
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
    >
      {children}
    </dialog>
  )
}

function Photos({ urls, title, openPhoto }: { urls: string[]; title: string; openPhoto: boolean }) {
  const [index, setIndex] = useState<number | null>(openPhoto ? 0 : null)
  const move = (by: number) => setIndex(current =>
    current === null ? null : (current + by + urls.length) % urls.length)
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {urls.map((url, i) => (
          <button key={i} type="button" aria-label={`View photo ${i + 1} of ${urls.length}`}
            className={`cursor-zoom-in ${i === 0 ? "col-span-3" : ""}`}
            onClick={() => setIndex(i)}>
            <PhotoFrame src={toDisplayImageUrl(url)} label={title} ratio={i === 0 ? "3 / 2" : "1 / 1"} />
          </button>
        ))}
      </div>
      {index !== null && (
        <Dialog gallery label={`Photos for ${title}`} close={() => setIndex(null)}>
          <div className="flex h-full flex-col items-center gap-3 p-4"
            onKeyDown={event => {
              if (event.key === "ArrowLeft") move(-1)
              if (event.key === "ArrowRight") move(1)
            }}>
            <button type="button" className="self-end p-3" aria-label="Close gallery" onClick={() => setIndex(null)}>
              <Icon name="close" size={22} />
            </button>
            <img className="min-h-0 w-full flex-1 object-contain" src={toDisplayImageUrl(urls[index])}
              alt={`${title}, photo ${index + 1}`} />
            <div className="flex items-center gap-6 pb-3">
              {urls.length > 1 && <button type="button" aria-label="Previous photo" className="p-3" onClick={() => move(-1)}>
                <Icon name="chevronRight" className="rotate-180" size={22} />
              </button>}
              <span aria-live="polite">{index + 1} / {urls.length}</span>
              {urls.length > 1 && <button type="button" aria-label="Next photo" className="p-3" onClick={() => move(1)}>
                <Icon name="chevronRight" size={22} />
              </button>}
            </div>
          </div>
        </Dialog>
      )}
    </>
  )
}

function Content({ collection, id, openPhoto }: EntryProps) {
  const [result, setResult] = useState<{ entry: Event | Memory; people: Person[] } | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    async function load() {
      const entry = await getTimelineEntry(collection, id)
      if (!active) return
      if (!entry) {
        setError("This entry is unavailable or has been removed.")
        return
      }
      const people = await listPeopleByIds(entry.peopleIds)
      if (active) setResult({ entry, people })
    }
    load().catch(() => {
      if (active) setError("Couldn’t load this entry. Please try again.")
    })
    return () => { active = false }
  }, [collection, id])

  if (error) return <p role="alert">{error}</p>
  if (!result) return <p role="status">Loading…</p>
  const { entry, people } = result
  const memory = "type" in entry ? null : entry
  return (
    <article className="space-y-6 wrap-anywhere">
      <header>
        <div className="flex items-center gap-3">
          <Chip tone={memory ? "sage" : "default"} icon={memory ? "memory" : "event"}>
            {"type" in entry ? entry.type + " event" : "Memory"}
          </Chip>
          {entry.date && <time className="muted text-sm" dateTime={entry.date}>{formatDate(entry.date)}</time>}
        </div>
        <h1 className="display mt-3 text-3xl leading-tight sm:text-4xl">{entry.title}</h1>
      </header>
      {memory?.imageUrls?.length ? <Photos urls={memory.imageUrls} title={entry.title} openPhoto={!!openPhoto} /> : null}
      {entry.description && <p className="leading-relaxed whitespace-pre-line">{entry.description}</p>}
      {memory?.audioUrl && <AudioPlayer src={memory.audioUrl} durationSeconds={memory.durationSeconds} />}
      {people.length > 0 && (
        <section>
          <h2 className="eyebrow mb-3">People</h2>
          <div className="flex flex-wrap gap-2">
            {people.map(person => (
              <Link key={person.id} href={`/profile/${person.id}`}>
                <Chip tone="sage" icon="people">{person.firstName} {person.lastName}</Chip>
              </Link>
            ))}
          </div>
        </section>
      )}
      {memory && <>
        <MemoryReactions memoryId={id} />
        <MemoryComments memoryId={id} />
      </>}
    </article>
  )
}

export default function EntryDetail(props: EntryProps) {
  const router = useRouter()
  const close = () => router.back()
  const body = (
    <div className="mx-auto min-h-full max-w-3xl px-6 pb-10 sm:px-10">
      <div className="sticky top-0 z-10 mb-4 flex items-center justify-between bg-[var(--paper)] py-3">
        {props.modal ? <span className="eyebrow">Family history</span> :
          <Link href="/timeline" className="inline-flex items-center gap-2 py-3 text-sm">
            <Icon name="arrow" className="rotate-180" /> Timeline
          </Link>}
        {props.modal && <button type="button" className="rounded-full border border-[var(--hairline)] p-3"
          aria-label="Close details" onClick={close}><Icon name="close" /></button>}
      </div>
      <Content {...props} />
    </div>
  )
  return (
    <ProtectedRoute returnTo={`/${props.collection}/${encodeURIComponent(props.id)}${props.openPhoto ? "?photo=1" : ""}`}>
      {props.modal ? <Dialog label={props.collection === "events" ? "Event details" : "Memory details"} close={close}>{body}</Dialog> : body}
    </ProtectedRoute>
  )
}
