export type DossierTone =
  | "performance-review"
  | "manager-1on1"
  | "resume-bullets"
  | "year-in-review";

export interface ImpactBullet {
  id: string;
  headline: string;
  detail: string;
  metric?: string;
  category: string;
}

export interface DossierSection {
  title: string;
  summary: string;
  bullets: ImpactBullet[];
}

export interface UnwrappedStat {
  label: string;
  value: string;
}

export interface UnwrappedHighlight {
  archetype: string;
  archetypeTagline: string;
  headlineStatValue: string;
  headlineStatLabel: string;
  secondaryStats: UnwrappedStat[];
  definingWins: string[];
  nextYearTrajectory: string;
  executiveQuote: string;
}

export interface GeneratedDossier {
  title: string;
  period: string;
  executiveSummary: string;
  sections: DossierSection[];
  promotionSignals: string[];
  unwrapped: UnwrappedHighlight;
}

export interface SavedDossierRecord {
  slug: string;
  authorName: string;
  role: string;
  tone: DossierTone;
  rawInput: string;
  dossier: GeneratedDossier;
  createdAt: string;
  updatedAt: string;
}
