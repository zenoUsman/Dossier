import type { GeneratedDossier } from "../types/dossier";

export interface SamplePersona {
  id: string;
  label: string;
  authorName: string;
  role: string;
  standups: string;
}

export const SAMPLE_INITIAL_DOSSIER: GeneratedDossier = {
  title: "Maya Lin's 2026 Impact Dossier",
  period: "FY 2026",
  executiveSummary:
    "Led high-leverage frontend architecture, performance, and accessibility initiatives across core billing and checkout surfaces. Eliminated critical latency bottlenecks, unlocked a $180k enterprise deal through VPAT compliance, and scaled team velocity through internal tooling and mentorship.",
  sections: [
    {
      title: "Performance & Core Architecture",
      summary:
        "Removed systemic rendering bottlenecks and modernized state management across high-traffic workflows.",
      bullets: [
        {
          id: "sample-1",
          headline: "Cut billing table p95 interaction latency by 91%",
          detail:
            "Diagnosed a memory leak causing 400-row re-renders per keystroke and implemented list virtualization, dropping p95 latency from 420ms to 38ms.",
          metric: "420ms → 38ms p95",
          category: "Performance",
        },
        {
          id: "sample-2",
          headline: "Trimmed initial JavaScript payload by 41% in Q3 sprint",
          detail:
            "Split heavy charting libraries into lazy-loaded chunks, shrinking the initial gzipped bundle from 510KB to 298KB and lifting mobile signup conversion by 6.4%.",
          metric: "-41% JS, +6.4% mobile",
          category: "Growth",
        },
        {
          id: "sample-3",
          headline: "Migrated checkout flow from legacy Redux to React Query + Zod",
          detail:
            "Partnered with two engineers to remove ~3,200 lines of boilerplate state code and eliminate two recurring race conditions in coupon redemption.",
          metric: "-3,200 LOC",
          category: "Architecture",
        },
      ],
    },
    {
      title: "Enterprise Readiness & Product Impact",
      summary:
        "Delivered compliance milestones and real-time collaboration capabilities with zero production regressions.",
      bullets: [
        {
          id: "sample-4",
          headline: "Passed enterprise VPAT accessibility review for Acme Corp",
          detail:
            "Led a full dashboard accessibility audit and resolved 64 contrast and keyboard-trap defects, directly unblocking a $180k ARR enterprise contract.",
          metric: "$180k ARR unlocked",
          category: "Enterprise",
        },
        {
          id: "sample-5",
          headline: "Authored RFC and shipped real-time collaboration cursors beta",
          detail:
            "Aligned Staff Engineering and Security on the frontend protocol design and rolled out the beta to 1,200 power users with zero P0 incidents.",
          metric: "1,200 beta users, 0 P0s",
          category: "Launch",
        },
      ],
    },
    {
      title: "Team Leverage & Mentorship",
      summary:
        "Multiplied engineering and design output through self-serve tooling and hands-on coaching.",
      bullets: [
        {
          id: "sample-6",
          headline: "Built internal Vite design-token previewer adopted by 100% of design",
          detail:
            "Created a zero-wait local preview tool so product designers could validate dark mode and spacing tokens without waiting on staging deploys.",
          metric: "100% design adoption",
          category: "Tooling",
        },
        {
          id: "sample-7",
          headline: "Mentored two summer interns to early production launches",
          detail:
            "Guided both interns through TypeScript generics and testing practices; both shipped customer-facing features before week 6 and one accepted a full-time return offer.",
          metric: "1 full-time return offer",
          category: "Mentorship",
        },
      ],
    },
  ],
  promotionSignals: [
    "Operating at Staff scope by authoring cross-functional RFCs and securing Staff Eng + Security sign-off independently.",
    "Directly tied frontend performance and accessibility work to measurable revenue ($180k ARR) and conversion (+6.4% mobile).",
    "Multiplied org-wide velocity by building internal tooling adopted by the entire product design team.",
  ],
  unwrapped: {
    archetype: "The Latency Surgeon",
    archetypeTagline:
      "You cut through bloat and turn sluggish interfaces and legacy state into fast, reliable products.",
    headlineStatValue: "91%",
    headlineStatLabel: "Drop in billing table p95 latency",
    secondaryStats: [
      { label: "Initial bundle trimmed", value: "-41%" },
      { label: "Enterprise ARR unlocked", value: "$180k" },
      { label: "Beta users shipped cleanly", value: "1,200" },
    ],
    definingWins: [
      "Eliminated 64 accessibility issues to close the $180k Acme Corp enterprise deal.",
      "Lifted mobile signup conversion 6.4% by cutting initial JS payload from 510KB to 298KB.",
      "Authored the collaboration RFC and launched real-time cursors to 1,200 power users with zero P0s.",
    ],
    nextYearTrajectory:
      "Well-positioned to own cross-team frontend platform standards and scale real-time collaboration from beta to general availability in 2027.",
    executiveQuote:
      "Strong frontend craft paired with clear commercial judgment, consistently turning technical cleanup into faster product growth.",
  },
};

export const SAMPLE_PERSONAS: SamplePersona[] = [
  {
    id: "frontend",
    label: "Senior Frontend Engineer",
    authorName: "Maya Lin",
    role: "Senior Frontend Engineer",
    standups: `Jan 14: Finally tracked down that memory leak in the billing table. The bundle was re-rendering 400 rows on every keystroke. Virtualized the list, p95 interaction latency dropped from 420ms to 38ms.
Feb 09: Paired with Alex and Priya to migrate our checkout flow from legacy Redux to React Query + Zod. Cut ~3,200 lines of boilerplate and eliminated 2 recurring race conditions in coupon redemption.
Mar 22: Led the accessibility audit for the core dashboard. Fixed 64 contrast and keyboard trap issues so we passed the enterprise VPAT review for Acme Corp ($180k ARR deal).
May 04: Built an internal design-token previewer in Vite so designers can test dark mode and spacing changes without waiting for staging deploys. Adoption hit 100% of the product design team.
Jul 18: Mentored two summer interns on TypeScript generics and testing patterns. Both shipped customer-facing features before week 6; one accepted a full-time return offer.
Sep 11: Owned the Q3 performance sprint. Moved heavy charting to lazy chunks and trimmed initial JS payload by 41% (from 510KB to 298KB gzipped). Signup conversion went up 6.4% on mobile.
Nov 03: Wrote the frontend RFC for our real-time collaboration cursors and got sign-off from Staff Eng + Security. Shipped the beta to 1,200 power users with zero P0 incidents.`,
  },
  {
    id: "pm",
    label: "Product Manager",
    authorName: "Devon Brooks",
    role: "Product Manager, Growth & Activation",
    standups: `Jan 28: Ran 18 customer interviews with churned trial users. Discovered 70% got stuck connecting their first data source because the OAuth callback docs were buried.
Feb 19: Shipped the guided 3-step onboarding checklist with sample sandbox data. Day-7 activation rose from 29% to 44% within 4 weeks.
Apr 08: Re-scoped the Q2 Enterprise Audit Log feature after eng flagged a 9-week estimate. Cut non-essential CSV filters to ship v1 in 4 weeks; unblocked 3 enterprise renewals worth $420k combined.
Jun 15: Launched self-serve annual billing upgrades inside the workspace settings. Generated $95k in net-new annual cashflow in the first 45 days with zero sales touches.
Aug 21: Co-authored the pricing & packaging experiment with Finance. Tested seat-based vs usage-based tiers across 600 cohorts. The new hybrid plan increased expansion MRR by 14%.
Oct 14: Created a weekly "Voice of Customer" digest summarizing top 5 support tickets + Gong call clips. Engineering adopted 9 of the 12 quick-win fixes proposed in Q4.
Dec 02: Wrapped the 2027 Growth Roadmap and aligned Eng, Design, and Marketing leads on 3 core bets.`,
  },
  {
    id: "founder",
    label: "Indie Founder / Full-Stack",
    authorName: "Tariq Hassan",
    role: "Founder & Full-Stack Builder",
    standups: `Feb 02: Shipped MVP of PulseCheck (uptime + changelog monitor) in 11 days. First 40 users came from a Hacker News "Show HN" thread (#4 on front page for 6 hours).
Mar 17: Added Stripe subscriptions and usage alerts. Hit first $1,000 MRR with 38 paying teams and only 2 support tickets all month.
May 29: Rewrote the webhook ingestion pipeline on serverless functions + Postgres queues after a traffic spike dropped 3% of pings. Now handles 1.4M events/day at 99.98% delivery.
Aug 05: Launched a public status-page badge ("Powered by PulseCheck") that turned into our #1 organic acquisition channel. 52% of new signups now come from referral clicks.
Oct 20: Built an AI incident postmortem drafter so on-call devs don't write outage reports from scratch. Cut median postmortem publish time from 2 days to 18 minutes.
Nov 30: Crossed $6,800 MRR, 210 paying customers, and 94% net dollar retention, completely bootstrapped while keeping infra costs under $190/month.`,
  },
];
