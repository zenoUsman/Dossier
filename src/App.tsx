import { useEffect, useState } from "react";
import {
  FileText,
  Sparkles,
  Copy,
  Check,
  Printer,
  Share2,
  Loader2,
  FolderOpen,
  ArrowLeft,
  AlertCircle,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { SAMPLE_INITIAL_DOSSIER, SAMPLE_PERSONAS } from "./data/samples";
import { dossierToMarkdown } from "./lib/markdown";
import { BragDocView } from "./components/BragDocView";
import { UnwrappedView } from "./components/UnwrappedView";
import type {
  DossierTone,
  GeneratedDossier,
  SavedDossierRecord,
} from "./types/dossier";

interface SavedSummary {
  slug: string;
  authorName: string;
  role: string;
  tone: DossierTone;
  title: string;
  updatedAt: string;
}

const TONE_OPTIONS: { value: DossierTone; label: string }[] = [
  { value: "performance-review", label: "Performance review" },
  { value: "manager-1on1", label: "Manager 1:1" },
  { value: "resume-bullets", label: "Resume bullets" },
  { value: "year-in-review", label: "2026 Unwrapped" },
];

function getSlugFromPath(): string | null {
  const match = window.location.pathname.match(/^\/doc\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [sharedSlug, setSharedSlug] = useState<string | null>(() =>
    getSlugFromPath()
  );

  // Input state
  const [authorName, setAuthorName] = useState(SAMPLE_PERSONAS[0].authorName);
  const [role, setRole] = useState(SAMPLE_PERSONAS[0].role);
  const [tone, setTone] = useState<DossierTone>("performance-review");
  const [rawInput, setRawInput] = useState(SAMPLE_PERSONAS[0].standups);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(
    SAMPLE_PERSONAS[0].id
  );

  // Output & UI state — opens directly on the live interactive sample dossier
  const [dossier, setDossier] = useState<GeneratedDossier | null>(() =>
    getSlugFromPath() ? null : SAMPLE_INITIAL_DOSSIER
  );
  const [isSamplePreview, setIsSamplePreview] = useState<boolean>(
    () => !getSlugFromPath()
  );
  const [activeTab, setActiveTab] = useState<"brag-doc" | "unwrapped">(
    "brag-doc"
  );
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingShared, setIsLoadingShared] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Saved library state (Netlify Database)
  const [showLibrary, setShowLibrary] = useState(false);
  const [savedDocs, setSavedDocs] = useState<SavedSummary[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);

  const shareUrl = savedSlug
    ? `${window.location.origin}/doc/${savedSlug}`
    : null;

  useEffect(() => {
    const handlePopState = () => setSharedSlug(getSlugFromPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!sharedSlug) return;
    let cancelled = false;
    setIsLoadingShared(true);
    setErrorMessage(null);

    fetch(`/api/docs/${encodeURIComponent(sharedSlug)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load dossier.");
        return data.doc as SavedDossierRecord;
      })
      .then((doc) => {
        if (cancelled) return;
        setAuthorName(doc.authorName);
        setRole(doc.role);
        setTone(doc.tone);
        setRawInput(doc.rawInput);
        setDossier(doc.dossier);
        setIsSamplePreview(false);
        setSavedSlug(doc.slug);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Could not load shared dossier."
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingShared(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sharedSlug]);

  const fetchLibrary = async () => {
    setIsLoadingLibrary(true);
    try {
      const res = await fetch("/api/docs");
      const data = await res.json();
      if (res.ok && Array.isArray(data.docs)) {
        setSavedDocs(data.docs);
      }
    } catch {
      // Quietly ignore if DB isn't provisioned yet in offline local dev
    } finally {
      setIsLoadingLibrary(false);
    }
  };

  const toggleLibrary = () => {
    const next = !showLibrary;
    setShowLibrary(next);
    if (next) {
      fetchLibrary();
    }
  };

  const loadSample = (personaId: string) => {
    const persona = SAMPLE_PERSONAS.find((p) => p.id === personaId);
    if (!persona) return;
    setActivePersonaId(persona.id);
    setAuthorName(persona.authorName);
    setRole(persona.role);
    setRawInput(persona.standups);
    setSavedSlug(null);
    setErrorMessage(null);
  };

  const handleGenerate = async () => {
    if (!rawInput.trim() || rawInput.trim().length < 20) {
      setErrorMessage(
        "Paste at least a few standup notes or work updates so there is enough context to build your dossier."
      );
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);
    setSavedSlug(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || "Builder",
          role: role.trim() || "Builder",
          tone,
          rawInput: rawInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate dossier.");
      }

      setDossier(data.dossier as GeneratedDossier);
      setIsSamplePreview(false);
      if (tone === "year-in-review") {
        setActiveTab("unwrapped");
      } else {
        setActiveTab("brag-doc");
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating your dossier."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveShareLink = async () => {
    if (!dossier) return;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: savedSlug ?? undefined,
          authorName: authorName.trim() || "Builder",
          role: role.trim() || "Builder",
          tone,
          rawInput: rawInput.trim(),
          dossier,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not save dossier to database.");
      }

      const slug = data.doc.slug as string;
      setSavedSlug(slug);
      setIsSamplePreview(false);
      const url = `${window.location.origin}/doc/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not save dossier to Netlify Blobs."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!dossier) return;
    const md = dossierToMarkdown(dossier, authorName, role);
    await navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const openSavedDoc = (slug: string) => {
    window.history.pushState({}, "", `/doc/${slug}`);
    setSharedSlug(slug);
    setShowLibrary(false);
  };

  const deleteSavedDoc = async (slug: string) => {
    try {
      await fetch(`/api/docs/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      setSavedDocs((prev) => prev.filter((d) => d.slug !== slug));
      if (savedSlug === slug) setSavedSlug(null);
    } catch {
      // ignore
    }
  };

  const returnToEditor = () => {
    window.history.pushState({}, "", "/");
    setSharedSlug(null);
    if (!dossier) {
      setDossier(SAMPLE_INITIAL_DOSSIER);
      setIsSamplePreview(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF1F5] text-[#0F1C34]">
      {/* Quiet Top Bar */}
      <header className="no-print sticky top-0 z-20 border-b border-[#D5DCE6] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 sm:px-6 h-14">
          <button
            type="button"
            onClick={returnToEditor}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4FD8] rounded-md"
          >
            <img
              src="/favicon.svg"
              alt="Dossier doodle icon"
              className="h-8 w-8 rounded-lg shrink-0"
            />
            <span className="font-serif text-lg font-semibold tracking-tight text-[#0F1C34]">
              Dossier
            </span>
            <span className="hidden md:inline-block ml-1 pl-3 border-l border-[#D5DCE6] text-xs text-[#52607A]">
              Standups to 2026 Brag Doc and Year in Review
            </span>
          </button>

          <div className="flex items-center gap-2">
            {sharedSlug && (
              <button
                type="button"
                onClick={returnToEditor}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1C34] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Create your own
              </button>
            )}
            <button
              type="button"
              onClick={toggleLibrary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1C34] hover:bg-[#F5F7FA] cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#1B4FD8]" />
              Saved dossiers
            </button>
          </div>
        </div>

        {/* Saved Dossiers Drawer */}
        {showLibrary && (
          <div className="border-t border-[#D5DCE6] bg-[#F8FAFC]">
            <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-[#0F1C34]">
                  Saved in Netlify Blobs
                </p>
                <button
                  type="button"
                  onClick={() => setShowLibrary(false)}
                  className="text-xs text-[#52607A] hover:text-[#0F1C34] cursor-pointer"
                >
                  Close
                </button>
              </div>
              {isLoadingLibrary ? (
                <p className="text-sm text-[#52607A] py-2">
                  Loading saved dossiers...
                </p>
              ) : savedDocs.length === 0 ? (
                <p className="text-sm text-[#52607A] py-2">
                  No saved dossiers yet. Save a share link to store it here.
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {savedDocs.map((doc) => (
                    <div
                      key={doc.slug}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#D5DCE6] bg-white px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => openSavedDoc(doc.slug)}
                        className="min-w-0 text-left flex-1 cursor-pointer"
                      >
                        <p className="truncate text-sm font-medium text-[#0F1C34] hover:text-[#1B4FD8]">
                          {doc.title}
                        </p>
                        <p className="truncate text-xs text-[#52607A]">
                          {doc.authorName}, {doc.role}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedDoc(doc.slug)}
                        aria-label="Delete saved dossier"
                        className="rounded p-1 text-[#52607A] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {errorMessage && (
          <div className="no-print mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <p className="flex-1">{errorMessage}</p>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {sharedSlug ? (
          <div className="mx-auto max-w-4xl space-y-5">
            {isLoadingShared ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-[#D5DCE6] bg-white py-20 text-sm text-[#52607A]">
                <Loader2 className="h-4 w-4 animate-spin text-[#1B4FD8]" />
                Loading shared dossier...
              </div>
            ) : dossier ? (
              <>
                <div className="no-print flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-lg border border-[#D5DCE6] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab("brag-doc")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "brag-doc"
                          ? "bg-[#0F1C34] text-white"
                          : "text-[#52607A] hover:text-[#0F1C34]"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Brag doc
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("unwrapped")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "unwrapped"
                          ? "bg-[#0F1C34] text-white"
                          : "text-[#52607A] hover:text-[#0F1C34]"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      2026 Unwrapped
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyMarkdown}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1C34] hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      {copiedMd ? (
                        <Check className="h-3.5 w-3.5 text-[#0E7C6B]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedMd ? "Copied Markdown" : "Copy Markdown"}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1C34] hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print / PDF
                    </button>
                  </div>
                </div>

                {activeTab === "brag-doc" ? (
                  <BragDocView
                    dossier={dossier}
                    authorName={authorName}
                    role={role}
                    readOnly
                    onUpdateDossier={setDossier}
                  />
                ) : (
                  <UnwrappedView
                    dossier={dossier}
                    authorName={authorName}
                    role={role}
                    shareUrl={shareUrl}
                  />
                )}
              </>
            ) : null}
          </div>
        ) : (
          /* Two-Pane Drafting Desk + Live Editorial Sheet */
          <div className="grid gap-7 lg:grid-cols-[380px_1fr] lg:items-start">
            {/* Left Rail: Quiet Drafting Desk */}
            <aside className="no-print lg:sticky lg:top-20 rounded-xl border border-[#D5DCE6] bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h1 className="font-serif text-[22px] font-semibold text-[#0F1C34] tracking-[-0.015em] leading-snug">
                  Draft your 2026 impact dossier
                </h1>
                <p className="mt-1 text-xs text-[#52607A] leading-relaxed">
                  Paste messy standups, Slack threads, or Jira tickets to build a calibration-ready Brag Doc and 2026 Unwrapped.
                </p>
              </div>

              {/* Sample Personas */}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#52607A]">
                  Sample work logs
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PERSONAS.map((persona) => {
                    const isSelected = activePersonaId === persona.id;
                    return (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => loadSample(persona.id)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#0F1C34] bg-[#0F1C34] text-white"
                            : "border-[#D5DCE6] bg-[#F8FAFC] text-[#283652] hover:border-[#0F1C34]"
                        }`}
                      >
                        {persona.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name & Role */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#52607A]">
                    Name
                  </span>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => {
                      setAuthorName(e.target.value);
                      setActivePersonaId(null);
                    }}
                    placeholder="Maya Lin"
                    className="w-full rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-sm text-[#0F1C34] focus:border-[#1B4FD8] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#52607A]">
                    Role
                  </span>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setActivePersonaId(null);
                    }}
                    placeholder="Senior Frontend Engineer"
                    className="w-full rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-sm text-[#0F1C34] focus:border-[#1B4FD8] focus:outline-none"
                  />
                </label>
              </div>

              {/* Writing Style */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-[#52607A]">
                  Writing style
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {TONE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTone(opt.value)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium text-left transition-colors cursor-pointer ${
                        tone === opt.value
                          ? "border-[#1B4FD8] bg-[#EFF4FF] text-[#1B4FD8]"
                          : "border-[#D5DCE6] bg-white text-[#3E4C67] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Standup Textarea */}
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#52607A]">
                    Standup notes and updates
                  </span>
                  <span className="tabular-nums text-[11px] text-[#6B7A94]">
                    {rawInput.length.toLocaleString()} chars
                  </span>
                </div>
                <textarea
                  rows={9}
                  value={rawInput}
                  onChange={(e) => {
                    setRawInput(e.target.value);
                    setActivePersonaId(null);
                  }}
                  placeholder="Paste your Slack standups, PR descriptions, shipped features, or wins from 2026..."
                  className="w-full rounded-lg border border-[#D5DCE6] bg-[#FAFBFD] p-3 text-xs text-[#0F1C34] leading-[1.6] focus:border-[#1B4FD8] focus:bg-white focus:outline-none"
                />
              </label>

              {/* Primary Action */}
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4FD8] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1742B8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Synthesizing dossier...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Synthesize with AI
                  </>
                )}
              </button>
            </aside>

            {/* Right Canvas: Published Dossier & 2026 Unwrapped */}
            <section className="space-y-4 min-w-0">
              {dossier && (
                <>
                  {/* Output Controls Bar */}
                  <div className="no-print flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-lg border border-[#D5DCE6] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab("brag-doc")}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          activeTab === "brag-doc"
                            ? "bg-[#0F1C34] text-white"
                            : "text-[#52607A] hover:text-[#0F1C34]"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Brag doc
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("unwrapped")}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          activeTab === "unwrapped"
                            ? "bg-[#0F1C34] text-white"
                            : "text-[#52607A] hover:text-[#0F1C34]"
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        2026 Unwrapped
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={handleSaveShareLink}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E7C6B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0B6658] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {isSaving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : copiedLink ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Share2 className="h-3.5 w-3.5" />
                        )}
                        {copiedLink
                          ? "Link copied"
                          : savedSlug
                            ? "Update share link"
                            : "Save share link"}
                      </button>

                      {shareUrl && (
                        <a
                          href={shareUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B4FD8] hover:bg-[#F5F7FA]"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleCopyMarkdown}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1C34] hover:bg-[#F5F7FA] cursor-pointer"
                      >
                        {copiedMd ? (
                          <Check className="h-3.5 w-3.5 text-[#0E7C6B]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedMd ? "Copied" : "Markdown"}
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1C34] hover:bg-[#F5F7FA] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Print / PDF
                      </button>
                    </div>
                  </div>

                  {/* Active View */}
                  {activeTab === "brag-doc" ? (
                    <BragDocView
                      dossier={dossier}
                      authorName={authorName}
                      role={role}
                      isSamplePreview={isSamplePreview}
                      onUpdateDossier={(updated) => {
                        setDossier(updated);
                        setIsSamplePreview(false);
                      }}
                    />
                  ) : (
                    <UnwrappedView
                      dossier={dossier}
                      authorName={authorName}
                      role={role}
                      shareUrl={shareUrl}
                    />
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#D5DCE6] bg-white py-3.5">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 text-xs text-[#52607A]">
          <span>
            Dossier. Built for Netlify Unwrapped (Work Tools and Year in Review).
          </span>
          <span>Netlify AI Gateway and Netlify Blobs</span>
        </div>
      </footer>
    </div>
  );
}
