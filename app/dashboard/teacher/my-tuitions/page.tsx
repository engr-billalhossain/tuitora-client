"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  GraduationCap,
  MapPin,
  Plus,
  RefreshCw,
  XCircle,
  Video,
} from "lucide-react"

import { toast } from "sonner"

import { bannerBackgroundStyle, cn } from "@/lib/utils"
import {
  getBookings,
  getMyTuitions,
  updateMyTuition,
  type Booking,
  type Tuition,
} from "@/lib/actions/postTuitions"
import { getSlot, normalizeSlots } from "@/lib/slots"

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
}

function StatusBadge({ status }: { status?: string }) {
  const normalized = (status || "pending").toLowerCase()
  const approved = normalized === "approved" || normalized === "published"
  const declined = normalized === "declined" || normalized === "rejected"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold",
        approved
          ? "border-[#B6F70B]/30 bg-[#B6F70B]/10 text-brand"
          : declined
            ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
            : "border-amber-400/30 bg-amber-400/10 text-amber-300"
      )}
    >
      {approved ? (
        <CheckCircle2 className="h-3 w-3" />
      ) : declined ? (
        <XCircle className="h-3 w-3" />
      ) : (
        <Clock3 className="h-3 w-3" />
      )}
      {approved ? "Approved" : declined ? "Declined" : "Pending review"}
    </span>
  )
}

function TuitionCard({
  tuition,
  bookings,
  onToggleActive,
}: {
  tuition: Tuition
  bookings: Booking[]
  onToggleActive?: (next: boolean) => void
}) {
  const isOnline = tuition.mode.toLowerCase() === "online"
  const bookedIds = new Set(
    bookings
      .filter((booking) => booking.tuitionId === tuition.id)
      .map((booking) => booking.slotId)
  )
  const offeredSlots = normalizeSlots(tuition.slots)

  return (
    <article
      style={bannerBackgroundStyle(tuition.bannerUrl)}
      className="rounded-2xl border border-border bg-card p-5 shadow-[0_8px_40px_rgba(0,0,0,0.2)] transition-colors hover:border-[#B6F70B]/25"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-extrabold text-foreground">{tuition.title}</h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Posted {formatDate(tuition.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-[10px] font-bold",
              tuition.isActive
                ? "border-sky-400/30 bg-sky-400/10 text-sky-300"
                : "border-border bg-foreground/5 text-muted-foreground"
            )}
          >
            {tuition.isActive ? "Active" : "Paused"}
          </span>
          <StatusBadge status={tuition.status} />
        </div>
      </div>

      {tuition.status === "declined" && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-[11px] leading-relaxed text-rose-300">
          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          This tuition was declined by the admin and is not visible to students.
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground/80">
          {tuition.subject}
        </span>
        <span className="rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground/80">
          {tuition.classLevel}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold",
            isOnline
              ? "border-sky-400/25 bg-sky-400/10 text-sky-300"
              : "border-violet-400/25 bg-violet-400/10 text-violet-300"
          )}
        >
          {isOnline ? (
            <Video className="h-3 w-3" />
          ) : (
            <MapPin className="h-3 w-3" />
          )}
          {isOnline ? "Online" : "Offline"}
        </span>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">
          Time slots ({offeredSlots.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {offeredSlots.map((slotId) => {
            const slot = getSlot(slotId)
            const booked = bookedIds.has(slotId)
            return (
              <span
                key={slotId}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold",
                  booked
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    : "border-[#B6F70B]/25 bg-[#B6F70B]/5 text-brand"
                )}
              >
                {slot?.label ?? slotId} · {slot?.start}–{slot?.end}
                {booked && " · Booked"}
              </span>
            )
          })}
        </div>
      </div>

      {tuition.description && (
        <p className="mt-4 line-clamp-3 text-[12px] leading-relaxed text-muted-foreground">
          {tuition.description}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-[11px] font-semibold text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <DollarSign className="h-3.5 w-3.5 text-brand" />${tuition.fee || "0"} / month
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-brand" />
          {tuition.days || "—"} per week
        </span>
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-brand" />
          {tuition.bannerName || "No banner"}
        </span>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => onToggleActive?.(!tuition.isActive)}
          className="rounded-lg border border-border bg-foreground/5 px-3 py-1.5 text-[11px] font-bold text-foreground/80 transition-colors hover:border-[#B6F70B]/40 hover:text-foreground"
        >
          {tuition.isActive ? "Pause (hide from students)" : "Activate"}
        </button>
      </div>
    </article>
  )
}

export default function MyTuitionsPage() {
  const [tuitions, setTuitions] = React.useState<Tuition[]>([])
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(false)
  const [refreshKey, setRefreshKey] = React.useState(0)

  const handleRefresh = () => {
    setLoading(true)
    setRefreshKey((key) => key + 1)
  }

  async function handleToggleActive(tuition: Tuition, next: boolean) {
    try {
      await updateMyTuition(tuition.id, { isActive: next })
      setTuitions((current) =>
        current.map((item) =>
          item.id === tuition.id ? { ...item, isActive: next } : item
        )
      )
      toast.success(next ? "Tuition is now live" : "Tuition paused and hidden from students")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update tuition")
    }
  }

  React.useEffect(() => {
    let active = true

    Promise.all([getMyTuitions(), getBookings()])
      .then(([items, allBookings]) => {
        if (!active) return
        setTuitions(items)
        setBookings(allBookings)
        setError(false)
      })
      .catch((loadError) => {
        if (!active) return
        console.error("Failed to load your tuitions:", loadError)
        setError(true)
        toast.error(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your tuitions."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  return (
    <div className="-mx-4 -mt-4 min-h-screen bg-background text-foreground sm:-mx-6 sm:-mt-6">
      <div className="mx-auto max-w-[1100px] px-4 py-7 sm:px-6">
        {/* HEADER */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B6F70B]/50 bg-[#B6F70B]/5">
              <GraduationCap className="h-5 w-5 text-brand" strokeWidth={2} />
            </span>
            <div>
              <h1 className="text-[22px] leading-tight font-extrabold tracking-tight text-foreground">
                My Tuitions
              </h1>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                All the tuitions you have posted, with their review status.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              title="Refresh"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground/80 transition-colors hover:border-[#B6F70B]/40 hover:text-foreground disabled:opacity-50"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>
            <Link
              href="/dashboard/teacher/post-tuition"
              className="flex h-9 items-center gap-2 rounded-lg bg-[#B6F70B] px-4 text-[11px] font-extrabold text-[#0B1100] transition-colors hover:bg-[#C9FF42]"
            >
              <Plus className="h-4 w-4" />
              Post Tuition
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/5 px-4 py-3 text-[11px] font-semibold text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Could not load your tuitions. Please try refreshing.
          </div>
        )}

        {/* CONTENT */}
        {loading ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        ) : tuitions.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B6F70B]/20 bg-[#B6F70B]/5">
              <BookOpen className="h-6 w-6 text-brand" />
            </span>
            <h2 className="mt-4 text-[15px] font-extrabold text-foreground">
              No tuitions yet
            </h2>
            <p className="mt-1.5 max-w-sm text-[12px] text-muted-foreground">
              Post your first tuition and it will appear here while it waits for
              admin approval.
            </p>
            <Link
              href="/dashboard/teacher/post-tuition"
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[#B6F70B] px-4 text-[11px] font-extrabold text-[#0B1100] transition-colors hover:bg-[#C9FF42]"
            >
              Post your first tuition <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-6 text-[11px] font-semibold text-muted-foreground">
              {tuitions.length} tuition{tuitions.length === 1 ? "" : "s"} found
            </p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {tuitions.map((tuition) => (
                <TuitionCard
                  key={tuition.id}
                  tuition={tuition}
                  bookings={bookings}
                  onToggleActive={(next) => handleToggleActive(tuition, next)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
