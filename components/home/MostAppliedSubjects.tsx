"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, TrendingUp, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SubjectIconTile } from "@/components/tuitions/SubjectIcon";
import {
  getBookings,
  getTuitions,
} from "@/lib/actions/postTuitions";
import { iconForSubject } from "@/lib/tuitions";

type SubjectCount = { subject: string; count: number };

export function MostAppliedSubjects() {
  const [subjects, setSubjects] = React.useState<SubjectCount[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    Promise.all([getBookings(), getTuitions("approved")])
      .then(([bookings, tuitions]) => {
        if (!active) return;
        const subjectById = new Map(tuitions.map((item) => [item.id, item.subject]));
        const counts = new Map<string, number>();
        for (const booking of bookings) {
          const subject = subjectById.get(booking.tuitionId);
          if (!subject) continue;
          counts.set(subject, (counts.get(subject) ?? 0) + 1);
        }
        const ranked = Array.from(counts, ([subject, count]) => ({ subject, count }))
          .sort((a, b) => b.count - a.count || a.subject.localeCompare(b.subject))
          .slice(0, 6);

        // Keep the popular categories visible even before the first application.
        setSubjects(
          ranked.length > 0
            ? ranked
            : [
                { subject: "Mathematics", count: 0 },
                { subject: "Physics", count: 0 },
                { subject: "ICT / Programming", count: 0 },
                { subject: "IELTS & Spoken English", count: 0 },
              ]
        );
      })
      .catch((error) => {
        console.error("Failed to load applied subjects:", error);
        if (active) toast.error("Could not load popular subjects.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const max = subjects[0]?.count ?? 1;

  return (
    <section className="w-full bg-background px-5 py-14 text-foreground sm:px-8 sm:py-16 lg:px-14">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-brand uppercase">
              <TrendingUp className="h-4 w-4" />
              What students are learning
            </div>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Most Applied Subjects
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Based on real tuition applications from students like you.
            </p>
          </div>
          <Link
            href="/tuitions"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand transition-colors hover:text-brand"
          >
            Explore all subjects <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-[92px] animate-pulse rounded-2xl bg-card"
              />
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <Card className="mt-8 rounded-2xl border border-dashed border-border bg-card py-0 shadow-none">
            <CardContent className="flex flex-col items-center gap-2 p-8 text-center">
              <Users className="h-6 w-6 text-brand" />
              <p className="text-[13px] font-extrabold text-foreground">
                No applications yet
              </p>
              <p className="text-[11px] text-muted-foreground">
                Subjects will appear here as students apply for tuition.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((item, index) => (
              <Link
                key={item.subject}
                href={`/tuitions?search=${encodeURIComponent(item.subject)}`}
                className="group rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B6F70B]/40 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <SubjectIconTile
                    icon={iconForSubject(item.subject)}
                    className="h-10 w-10"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-extrabold text-foreground">
                        {item.subject}
                      </p>
                      <Badge className="border-[#B6F70B]/25 bg-[#B6F70B]/10 text-[10px] font-bold text-brand">
                        #{index + 1}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[10px] font-semibold text-muted-foreground">
                      {item.count} application{item.count === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-foreground/[0.06]">
                  <div
                    className="h-full rounded-full bg-[#B6F70B] transition-all group-hover:bg-[#C9FF42]"
                    style={{ width: `${Math.max(12, (item.count / max) * 100)}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
