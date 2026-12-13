import { useState } from "react";
import { Pencil, Check, Trash2, Plus } from "lucide-react";
import type { GeneratedDossier, ImpactBullet } from "../types/dossier";

interface BragDocViewProps {
  dossier: GeneratedDossier;
  authorName: string;
  role: string;
  readOnly?: boolean;
  isSamplePreview?: boolean;
  onUpdateDossier: (updated: GeneratedDossier) => void;
}

export function BragDocView({
  dossier,
  authorName,
  role,
  readOnly = false,
  isSamplePreview = false,
  onUpdateDossier,
}: BragDocViewProps) {
  const [editingBulletId, setEditingBulletId] = useState<string | null>(null);
  const [draftBullet, setDraftBullet] = useState<ImpactBullet | null>(null);

  const startEditing = (bullet: ImpactBullet) => {
    if (readOnly) return;
    setEditingBulletId(bullet.id);
    setDraftBullet({ ...bullet });
  };

  const saveEdit = (sectionIndex: number) => {
    if (!draftBullet) return;
    const nextSections = dossier.sections.map((section, idx) => {
      if (idx !== sectionIndex) return section;
      return {
        ...section,
        bullets: section.bullets.map((b) =>
          b.id === draftBullet.id ? draftBullet : b
        ),
      };
    });
    onUpdateDossier({ ...dossier, sections: nextSections });
    setEditingBulletId(null);
    setDraftBullet(null);
  };

  const deleteBullet = (sectionIndex: number, bulletId: string) => {
    const nextSections = dossier.sections
      .map((section, idx) => {
        if (idx !== sectionIndex) return section;
        return {
          ...section,
          bullets: section.bullets.filter((b) => b.id !== bulletId),
        };
      })
      .filter((s) => s.bullets.length > 0);

    onUpdateDossier({ ...dossier, sections: nextSections });
  };

  const addBullet = (sectionIndex: number) => {
    const newId = `b-${Date.now()}`;
    const newBullet: ImpactBullet = {
      id: newId,
      headline: "New impact highlight",
      detail: "Describe the action you took and the measurable outcome.",
      metric: "",
      category: "Impact",
    };
    const nextSections = dossier.sections.map((section, idx) => {
      if (idx !== sectionIndex) return section;
      return {
        ...section,
        bullets: [...section.bullets, newBullet],
      };
    });
    onUpdateDossier({ ...dossier, sections: nextSections });
    setEditingBulletId(newId);
    setDraftBullet(newBullet);
  };

  return (
    <article className="print-sheet sheet-reveal overflow-hidden rounded-xl bg-white border border-[#D5DCE6] shadow-[0_1px_2px_rgba(15,28,52,0.04)]">
      {/* Subtle archival top rule */}
      <div className="h-1 w-full bg-[#0F1C34]" />

      <div className="px-6 py-7 sm:px-11 sm:py-10 space-y-9">
        {/* Document Header */}
        <header className="border-b border-[#DCE3EE] pb-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-[28px] sm:text-[34px] font-semibold text-[#0F1C34] tracking-[-0.02em] leading-[1.15]">
              {dossier.title}
            </h2>
            <span className="tabular-nums text-sm font-medium text-[#0E7C6B]">
              {dossier.period}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#52607A]">
              <span className="font-medium text-[#0F1C34]">{authorName}</span>,{" "}
              {role}
            </p>
            {isSamplePreview && (
              <span className="no-print text-xs text-[#52607A] bg-[#F1F5F9] px-2.5 py-0.5 rounded-full">
                Interactive sample preview
              </span>
            )}
          </div>

          <p className="mt-5 text-[15px] text-[#283652] leading-[1.68] max-w-[65ch]">
            {dossier.executiveSummary}
          </p>
        </header>

        {/* Thematic Sections — editorial typography, no nested card boxes */}
        <div className="space-y-9">
          {dossier.sections.map((section, sectionIdx) => (
            <section
              key={`${section.title}-${sectionIdx}`}
              className="space-y-4"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-[#E8EDF4] pb-2.5">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#0F1C34] tracking-[-0.01em]">
                    {section.title}
                  </h3>
                  {section.summary && (
                    <p className="text-sm text-[#52607A] mt-0.5 max-w-[65ch]">
                      {section.summary}
                    </p>
                  )}
                </div>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => addBullet(sectionIdx)}
                    className="no-print inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#1B4FD8] hover:bg-[#EFF4FF] transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add win
                  </button>
                )}
              </div>

              <ul className="divide-y divide-[#EFF3F8]">
                {section.bullets.map((bullet) => {
                  const isEditing =
                    editingBulletId === bullet.id && draftBullet !== null;

                  if (isEditing) {
                    return (
                      <li key={bullet.id} className="py-4">
                        <div className="rounded-lg border border-[#1B4FD8] bg-[#F8FAFF] p-4 space-y-3">
                          <div className="grid gap-2.5 sm:grid-cols-[1fr_190px]">
                            <input
                              type="text"
                              value={draftBullet.headline}
                              onChange={(e) =>
                                setDraftBullet({
                                  ...draftBullet,
                                  headline: e.target.value,
                                })
                              }
                              placeholder="Impact headline"
                              className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm font-medium text-[#0F1C34] focus:border-[#1B4FD8] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={draftBullet.metric ?? ""}
                              onChange={(e) =>
                                setDraftBullet({
                                  ...draftBullet,
                                  metric: e.target.value,
                                })
                              }
                              placeholder="Metric (optional)"
                              className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0E7C6B] tabular-nums focus:border-[#1B4FD8] focus:outline-none"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={draftBullet.detail}
                            onChange={(e) =>
                              setDraftBullet({
                                ...draftBullet,
                                detail: e.target.value,
                              })
                            }
                            className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#283652] focus:border-[#1B4FD8] focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingBulletId(null);
                                setDraftBullet(null);
                              }}
                              className="rounded-md px-3 py-1.5 text-xs font-medium text-[#52607A] hover:bg-slate-100 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(sectionIdx)}
                              className="inline-flex items-center gap-1.5 rounded-md bg-[#1B4FD8] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1742B8] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Save changes
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={bullet.id}
                      className="group py-4 first:pt-1 last:pb-1"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 max-w-[65ch]">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                            <h4 className="font-semibold text-[15px] text-[#0F1C34] leading-snug">
                              {bullet.headline}
                            </h4>
                            {bullet.metric && (
                              <span className="tabular-nums inline-flex items-center rounded bg-[#E8F5F1] px-2 py-0.5 text-xs font-medium text-[#0E7C6B]">
                                {bullet.metric}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#3E4C67] leading-[1.65]">
                            {bullet.detail}
                          </p>
                        </div>

                        {!readOnly && (
                          <div className="no-print flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => startEditing(bullet)}
                              aria-label="Edit win"
                              className="rounded p-1.5 text-[#52607A] hover:bg-[#F1F5F9] hover:text-[#0F1C34] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                deleteBullet(sectionIdx, bullet.id)
                              }
                              aria-label="Remove win"
                              className="rounded p-1.5 text-[#52607A] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        {/* Calibration & Next-Level Scope Signals */}
        {dossier.promotionSignals.length > 0 && (
          <section className="border-t border-[#DCE3EE] pt-7">
            <h3 className="font-serif text-lg font-semibold text-[#0F1C34]">
              Calibration and next-level scope
            </h3>
            <ul className="mt-3.5 space-y-2.5 max-w-[65ch]">
              {dossier.promotionSignals.map((signal, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-[#283652] leading-[1.6]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B4FD8]" />
                  <span>{signal}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
