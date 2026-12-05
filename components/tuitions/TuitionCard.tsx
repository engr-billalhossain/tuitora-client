"use client";

import * as React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Heart,
  BookOpen,
  CalendarDays,
  Clock3,
  DollarSign,
  Eye,
  GraduationCap,
  MapPin,
  Star,
  UsersRound,
  Video,
} from "lucide-react";
import { toast } from "sonner";

import {
  FAVORITES_CHANGED_EVENT,
  readFavorites,
  syncFavoritesFromServer,
  toggleFavorite,
  type BrowseTuition,
} from "@/lib/tuitions";
import { cn, safeImageUrl } from "@/lib/utils";
import { BookButton } from "@/components/tuitions/BookButton";
import { TutorAvatar } from "@/components/tuitions/TutorAvatar";

const chipClass =
  "inline-flex items-center gap-2 rounded-lg border border-[#0B1100]/10 dark:border-white/[0.07] bg-[#0B1100]/[0.03] dark:bg-white/[0.035] px-2.5 py-1.5 text-[12px] font-semibold text-[#424B50] dark:text-gray-300";

function SaveButton({ tuitionId }: { tuitionId: string }) {
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    const sync = () => setSaved(readFavorites().includes(tuitionId));
    sync();
    void syncFavoritesFromServer().then(sync);
    window.addEventListener(FAVORITES_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [tuitionId]);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from saved tuitions" : "Save tuition"}
      title={saved ? "Remove from saved tuitions" : "Save tuition"}
      onClick={() => {
        const next = toggleFavorite(tuitionId);
        toast.success(
          next.includes(tuitionId)
            ? "Saved to your favorites"
            : "Removed from saved tuitions"
        );
      }}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0B1100]/10 dark:border-white/10 bg-white/[0.04] text-gray-400 transition-colors hover:border-[#B6F70B]/50 hover:text-[#B6F70B]"
    >
      <Heart className={cn("h-4 w-4", saved && "fill-[#B6F70B] text-[#B6F70B]")} />
    </button>
  );
}

export function TuitionCard({
  tuition,
  view = "grid",
}: {
  tuition: BrowseTuition;
  view?: "grid" | "list";
}) {
  const isOnline = tuition.mode.toLowerCase() === "online";
  const firstSlot = tuition.availableSlots[0];
  const bannerUrl = safeImageUrl(tuition.bannerUrl);

  return (
    <article
      className={cn(
        "group relative isolate overflow-hidden rounded-3xl border border-[#0B1100]/10 bg-white p-5 shadow-[0_12px_32px_rgba(17,33,20,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F5B849]/30 hover:shadow-[0_18px_40px_rgba(17,33,20,0.12)] dark:border-white/[0.07] dark:bg-[#0D1518] dark:shadow-[0_8px_30px_rgba(0,0,0,0.28)]"
      )}
    >
      {/* Golden crescent accents in the top-right corner */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-16 -right-24 h-36 w-64 -rotate-12 rounded-[50%] border-t border-[#F5B849]/20"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-20 -right-28 h-36 w-64 -rotate-12 rounded-[50%] border-t border-[#F5B849]/10"
      />

      <div className="relative z-10">
        {/* Banner image — only rendered when a tutor uploaded one */}
        {bannerUrl && (
          <div
            role="img"
            aria-label={`Banner image for ${tuition.title}`}
            className="mb-4 aspect-[2/1] w-full rounded-2xl border border-[#0B1100]/10 dark:border-white/10 bg-[#F7F9F5] dark:bg-[#141C21] bg-cover bg-center"
            style={{ backgroundImage: `url(${JSON.stringify(bannerUrl)})` }}
          />
        )}

        {/* Tutor row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <TutorAvatar
              name={tuition.tutorName}
              src={tuition.tutorImage}
              className="h-12 w-12 shrink-0 text-sm"
            />
            <span aria-hidden className="h-10 w-px shrink-0 bg-white/10" />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-[17px] leading-tight font-extrabold text-[#0B1100] dark:text-white">
                {tuition.tutorName}
                {tuition.verified && (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-[#B6F70B]"
                    aria-label="Verified tutor"
                  />
                )}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[13px] font-medium text-gray-500">
                {tuition.rating !== null ? (
                  <>
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-amber-700 dark:text-amber-300">
                      {tuition.rating.toFixed(1)}
                    </span>
                    {tuition.reviews > 0 && (
                      <span className="text-gray-500">
                        ({tuition.reviews} reviews)
                      </span>
                    )}
                  </>
                ) : (
                  <span>New tutor</span>
                )}
              </p>
            </div>
          </div>
          <SaveButton tuitionId={tuition.id} />
        </div>

        {/* Title */}
        <div className="mt-4 flex items-start gap-2.5">
          <span aria-hidden className="mt-1.5 h-5 w-1 shrink-0 rounded-full bg-[#F5B849]" />
          <Link
            href={`/tuitions/${tuition.id}`}
            className="line-clamp-2 text-[22px] leading-tight font-extrabold text-[#0B1100] transition-colors hover:text-[#8A5A00] dark:text-white dark:hover:text-[#F5B849]"
          >
            {tuition.title}
          </Link>
        </div>

        {/* Subject / class chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={chipClass}>
            <GraduationCap className="h-[18px] w-[18px] text-gray-400" />
            {tuition.classLevel}
          </span>
          <span className={chipClass}>
            <BookOpen className="h-[18px] w-[18px] text-gray-400" />
            {tuition.subject}
          </span>
          {view === "list" && tuition.description && (
            <p className="w-full line-clamp-2 text-[12px] leading-relaxed text-gray-500">
              {tuition.description}
            </p>
          )}
        </div>

        {/* Mode / days / fee */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold",
              isOnline
                ? "border-sky-400/25 bg-sky-400/[0.07] text-sky-700 dark:text-sky-300"
                : "border-violet-400/25 bg-violet-400/[0.07] text-violet-700 dark:text-violet-300"
            )}
          >
            {isOnline ? (
              <Video className="h-[18px] w-[18px]" />
            ) : (
              <MapPin className="h-[18px] w-[18px]" />
            )}
            {isOnline ? "Online" : "Offline"}
          </span>
          <span aria-hidden className="h-5 w-px bg-white/10" />
          <span className={chipClass}>
            <CalendarDays className="h-[18px] w-[18px] text-gray-400" />
            {tuition.days}
          </span>
          <span aria-hidden className="h-5 w-px bg-white/10" />
          <span className="inline-flex items-center gap-2 rounded-lg border border-[#F5B849]/15 bg-[#F5B849]/[0.07] px-2.5 py-1.5 text-[12px] font-bold text-[#8A5A00] dark:text-[#F5B849]">
            <DollarSign className="h-[18px] w-[18px]" />${tuition.fee}
            <span className="font-medium text-[#8A5A00]/75 dark:text-[#F5B849]/70">/ month</span>
          </span>
          {!isOnline && (
            <span className="text-[12px] text-gray-500">{tuition.location}</span>
          )}
        </div>

        <div className="my-3 h-px bg-white/[0.08]" />

        {/* Slot summary */}
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[13px] font-bold text-[#424B50] dark:text-gray-300">
            <UsersRound className="h-[18px] w-[18px] text-violet-400" />
            {tuition.availableSlots.length} slots open
          </span>
          <span aria-hidden className="h-5 w-px bg-white/10" />
          <span className="flex items-center gap-2 text-[13px] font-bold text-[#0B1100] dark:text-white">
            <Clock3 className="h-[18px] w-[18px] text-violet-400" />
            {firstSlot ? `${firstSlot.start} – ${firstSlot.end}` : "No slots"}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-3 flex gap-2.5">
          <Link
            href={`/tuitions/${tuition.id}`}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#0B1100]/10 dark:border-white/10 bg-[#0B1100]/[0.03] dark:bg-white/[0.035] text-[13px] font-bold text-[#424B50] transition-colors hover:border-[#B6F70B]/40 hover:bg-[#0B1100]/[0.05] dark:text-gray-200 dark:hover:border-white/20 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <Eye className="h-[18px] w-[18px]" />
            View Details
          </Link>
          <BookButton tuition={tuition} className="flex-[1.35]" />
        </div>
      </div>
    </article>
  );
}
