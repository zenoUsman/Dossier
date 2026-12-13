import type { GeneratedDossier } from "../types/dossier";

export function dossierToMarkdown(
  dossier: GeneratedDossier,
  authorName: string,
  role: string
): string {
  const lines: string[] = [];

  lines.push(`# ${dossier.title}`);
  lines.push(`**${authorName}**, ${role} (${dossier.period})`);
  lines.push("");
  lines.push("## Executive Summary");
  lines.push(dossier.executiveSummary);
  lines.push("");

  for (const section of dossier.sections) {
    lines.push(`## ${section.title}`);
    if (section.summary) {
      lines.push(`*${section.summary}*`);
      lines.push("");
    }
    for (const bullet of section.bullets) {
      const metricPart = bullet.metric ? ` \`[${bullet.metric}]\`` : "";
      lines.push(`- **${bullet.headline}**${metricPart}: ${bullet.detail}`);
    }
    lines.push("");
  }

  if (dossier.promotionSignals.length > 0) {
    lines.push("## Calibration & Next-Level Signals");
    for (const signal of dossier.promotionSignals) {
      lines.push(`- ${signal}`);
    }
    lines.push("");
  }

  lines.push("## 2026 Unwrapped");
  lines.push(`- **Archetype:** ${dossier.unwrapped.archetype}. ${dossier.unwrapped.archetypeTagline}`);
  lines.push(
    `- **Standout Metric:** ${dossier.unwrapped.headlineStatValue} (${dossier.unwrapped.headlineStatLabel})`
  );
  lines.push(`- **2027 Trajectory:** ${dossier.unwrapped.nextYearTrajectory}`);

  return lines.join("\n");
}
