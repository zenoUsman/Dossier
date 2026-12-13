import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { GeneratedDossier } from "../types/dossier";

interface UnwrappedViewProps {
  dossier: GeneratedDossier;
  authorName: string;
  role: string;
  shareUrl?: string | null;
}

export function UnwrappedView({
  dossier,
  authorName,
  role,
  shareUrl,
}: UnwrappedViewProps) {
  const [copiedBlurb, setCopiedBlurb] = useState(false);
  const { unwrapped } = dossier;

  const handleCopyBlurb = async () => {
    const text = [
      `2026 Work Unwrapped: ${unwrapped.archetype}`,
      `${unwrapped.archetypeTagline}`,
      ``,
      `Standout milestone: ${unwrapped.headlineStatValue} (${unwrapped.headlineStatLabel})`,
      ...unwrapped.definingWins.map((w) => `- ${w}`),
      ``,
      `2027 focus: ${unwrapped.nextYearTrajectory}`,
      shareUrl ? `\nFull dossier: ${shareUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    await navigator.clipboard.writeText(text);
    setCopiedBlurb(true);
    setTimeout(() => setCopiedBlurb(false), 2000);
  };

  return (
    <div className="sheet-reveal space-y-5">
      {/* The Centerpiece: Archival Blueprint 2026 Unwrapped Poster */}
      <section className="blueprint-grid relative overflow-hidden rounded-xl bg-[#0F1C34] text-white border border-[#1E3156]">
        <div className="px-7 py-8 sm:px-11 sm:py-10">
          {/* Top Ledger Bar */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/15 pb-5">
            <div>
              <p className="text-sm font-medium text-white">{authorName}</p>
              <p className="text-xs text-[#9BB0D4] mt-0.5">{role}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="tabular-nums text-xs text-[#9BB0D4]">
                {dossier.period}
              </span>
              <span className="rounded bg-[#0E7C6B] px-2.5 py-1 text-xs font-medium text-white">
                Year in Review
              </span>
            </div>
          </div>

          {/* Asymmetric Display Spread */}
          <div className="mt-9 grid gap-8 md:grid-cols-[1.55fr_1fr] md:items-end">
            <div className="space-y-3">
              <p className="text-xs text-[#9BB0D4]">2026 work archetype</p>
              <h2 className="font-serif text-4xl sm:text-[48px] font-semibold tracking-[-0.025em] text-white leading-[1.06]">
                {unwrapped.archetype}
              </h2>
              <p className="text-[15px] text-[#CFDCEF] max-w-[48ch] leading-[1.65] pt-1">
                {unwrapped.archetypeTagline}
              </p>
            </div>

            {/* Cobalt Impact Stamp */}
            <div className="rounded-lg bg-[#1B4FD8] p-6 border border-white/15">
              <p className="text-xs text-blue-100">Standout impact</p>
              <p className="font-serif tabular-nums text-4xl sm:text-5xl font-semibold text-white mt-2 tracking-tight leading-none">
                {unwrapped.headlineStatValue}
              </p>
              <p className="text-sm text-blue-100 mt-2.5 leading-snug">
                {unwrapped.headlineStatLabel}
              </p>
            </div>
          </div>

          {/* Secondary Figures Row — Hairline Ledger Style */}
          <dl className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-white/15 pt-6">
            {unwrapped.secondaryStats.map((stat, idx) => (
              <div key={`${stat.label}-${idx}`}>
                <dt className="text-xs text-[#9BB0D4]">{stat.label}</dt>
                <dd className="tabular-nums text-2xl font-semibold text-white mt-1 tracking-tight">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Editorial Two-Column Sheet (Single Bond Paper Surface, Vertical Hairline Divider) */}
      <section className="rounded-xl bg-white border border-[#D5DCE6] overflow-hidden">
        <div className="grid md:grid-cols-[1.15fr_1fr] divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
          {/* Left: Defining 2026 Wins */}
          <div className="p-6 sm:p-8">
            <h3 className="font-serif text-xl font-semibold text-[#0F1C34]">
              Defining wins of 2026
            </h3>
            <ul className="mt-4 space-y-3.5">
              {unwrapped.definingWins.map((win, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-[#283652] leading-[1.6]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0E7C6B]" />
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: 2027 Trajectory + Quote */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#FAFBFD]">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#0F1C34]">
                2027 trajectory
              </h3>
              <p className="mt-3 text-sm text-[#283652] leading-[1.65]">
                {unwrapped.nextYearTrajectory}
              </p>
            </div>

            <blockquote className="border-l-2 border-[#1B4FD8] pl-4">
              <p className="font-serif italic text-[16px] text-[#0F1C34] leading-[1.55]">
                “{unwrapped.executiveQuote}”
              </p>
            </blockquote>
          </div>
        </div>

        {/* Integrated Quiet Footer Action Strip */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-6 py-3.5 sm:px-8">
          <p className="text-sm text-[#52607A]">
            Copy a formatted recap for Slack, LinkedIn, or your annual self-review.
          </p>
          <button
            type="button"
            onClick={handleCopyBlurb}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F1C34] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1B2D4E] transition-colors cursor-pointer"
          >
            {copiedBlurb ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                Copied recap
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Unwrapped recap
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
