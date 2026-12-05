import Link from "next/link";
import { Check, Crown, GraduationCap, Sparkles, Users } from "lucide-react";

import { PRO_PLANS } from "@/lib/plans";

const groups = [
  {
    audience: "For Tutors",
    icon: GraduationCap,
    plans: [
      {
        name: "Free Tutor",
        price: "$0",
        features: ["Up to 2 tuition posts", "Student application alerts", "Standard support"],
        cta: "Get Started",
        href: "/sign-up",
        pro: false,
      },
      {
        name: "Pro Tutor",
        price: `$${(PRO_PLANS.tutor.amount / 100).toFixed(0)}`,
        features: [
          "Unlimited tuition posts",
          "Verified PRO badge",
          "Featured listings & priority support",
        ],
        cta: "Subscribe with Stripe",
        href: "/checkout?plan=tutor",
        pro: true,
      },
    ],
  },
  {
    audience: "For Students",
    icon: Users,
    plans: [
      {
        name: "Free Student",
        price: "$0",
        features: ["Browse all tuitions", "Apply to up to 5 tuitions", "Standard support"],
        cta: "Get Started",
        href: "/sign-up",
        pro: false,
      },
      {
        name: "Pro Student",
        price: `$${(PRO_PLANS.student.amount / 100).toFixed(0)}`,
        features: [
          "Unlimited applications",
          "Verified PRO badge",
          "Priority tutor responses",
        ],
        cta: "Subscribe with Stripe",
        href: "/checkout?plan=student",
        pro: true,
      },
    ],
  },
];

export function PricingSection() {
  return (
    <section className="fade-up w-full border-t border-border bg-background px-5 py-14 text-foreground sm:px-8 sm:py-16 lg:px-14">
      <div className="mx-auto max-w-[1280px]">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-2 text-[11px] font-bold tracking-wide text-brand uppercase">
            <Sparkles className="h-4 w-4" />
            Simple, transparent pricing
          </div>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Choose the Plan That Fits You
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Free forever for getting started. Upgrade to PRO for more reach and priority.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <div key={group.audience} className="rounded-3xl border border-border bg-secondary p-6 shadow-sm">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                  <Icon className="h-4 w-4 text-brand" />
                  {group.audience}
                </h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {group.plans.map((plan) => (
                    <div
                      key={plan.name}
                      className={`flex h-full flex-col rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                        plan.pro
                          ? "border-[#B6F70B]/40 bg-[#B6F70B]/[0.04]"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-extrabold text-foreground">{plan.name}</h4>
                        {plan.pro && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A227]/40 bg-[#C9A227]/10 px-2 py-0.5 text-[9px] font-bold text-gold">
                            <Crown className="h-2.5 w-2.5" /> PRO
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-2xl font-extrabold text-brand">
                        {plan.price}
                        <span className="ml-1 text-[11px] font-semibold text-muted-foreground">/ month</span>
                      </p>
                      <ul className="mt-4 flex-1 space-y-2.5">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2 text-xs leading-5 text-foreground/80">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={plan.href}
                        className={`mt-5 inline-flex h-10 w-full items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                          plan.pro
                            ? "bg-[#B6F70B] text-black hover:bg-[#C9FF42]"
                            : "border border-border text-foreground/80 hover:border-[#B6F70B] hover:text-brand"
                        }`}
                      >
                        {plan.cta}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/pricing"
            className="inline-flex text-xs font-bold text-brand transition-colors hover:text-brand"
          >
            Compare every feature on the pricing page →
          </Link>
        </div>
      </div>
    </section>
  );
}
