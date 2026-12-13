import type { Config } from "@netlify/functions";
import OpenAI from "openai";
import { z } from "zod";

const RequestSchema = z.object({
  authorName: z.string().trim().max(80).optional().default("Builder"),
  role: z.string().trim().max(100).optional().default("Software Engineer"),
  tone: z
    .enum([
      "performance-review",
      "manager-1on1",
      "resume-bullets",
      "year-in-review",
    ])
    .default("performance-review"),
  rawInput: z.string().trim().min(20, "Please paste at least a couple of standup notes or work updates.").max(20000),
});

const BulletSchema = z.object({
  id: z.string(),
  headline: z.string(),
  detail: z.string(),
  metric: z.string().optional(),
  category: z.string(),
});

const DossierSchema = z.object({
  title: z.string(),
  period: z.string(),
  executiveSummary: z.string(),
  sections: z
    .array(
      z.object({
        title: z.string(),
        summary: z.string(),
        bullets: z.array(BulletSchema).min(1),
      })
    )
    .min(1),
  promotionSignals: z.array(z.string()).min(1),
  unwrapped: z.object({
    archetype: z.string(),
    archetypeTagline: z.string(),
    headlineStatValue: z.string(),
    headlineStatLabel: z.string(),
    secondaryStats: z
      .array(
        z.object({
          label: z.string(),
          value: z.string(),
        })
      )
      .min(2)
      .max(4),
    definingWins: z.array(z.string()).min(2).max(4),
    nextYearTrajectory: z.string(),
    executiveQuote: z.string(),
  }),
});

const TONE_GUIDANCE: Record<string, string> = {
  "performance-review":
    "Formal, evidence-backed, calibration-ready language using STAR impact framing (action + measurable business or technical outcome). Ideal for annual review packets.",
  "manager-1on1":
    "Clear, conversational, collaborative tone highlighting wins, leverage, and concrete growth signals for a 1:1 check-in with a manager.",
  "resume-bullets":
    "Ultra-concise, action-verb-led, metric-first bullet points ready to paste directly onto a resume or LinkedIn experience section.",
  "year-in-review":
    "Warm, reflective, celebratory narrative framing 2026 milestones with vivid storytelling while still grounded in concrete achievements.",
};

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsedReq = RequestSchema.safeParse(body);
  if (!parsedReq.success) {
    const message = parsedReq.error.issues[0]?.message ?? "Invalid input.";
    return Response.json({ error: message }, { status: 400 });
  }

  const { authorName, role, tone, rawInput } = parsedReq.data;

  try {
    // Zero-config initialization: Netlify AI Gateway injects credentials and base URL automatically.
    const openai = new OpenAI();

    const systemPrompt = `You are an expert engineering & product career coach who turns messy standup logs, Slack updates, and ticket notes into an executive-grade Brag Doc and a 2026 Year in Review ("Unwrapped").

Rules:
1. Stay strictly faithful to the facts and numbers in the user's notes. Never fabricate metrics that aren't present or directly inferable (e.g., counting items in the input is fine, inventing revenue is not).
2. Group achievements into 2 to 4 thematic sections (e.g., "Technical Execution & Performance", "Cross-Functional Leadership", "Product & Revenue Impact", "Team Leverage & Mentorship").
3. Every bullet should have a punchy headline (5-10 words), a sharp detail sentence (1-2 sentences), an optional short metric badge (e.g., "-41% JS payload", "$180k ARR", "29% → 44% activation"), and a short category label.
4. For the "unwrapped" object, craft a memorable, dignified 2026 Work Archetype (e.g., "The Latency Surgeon", "The Zero-to-One Architect", "The Activation Catalyst"), a concise tagline, one standout headline stat pulled from the notes, 3 crisp secondary stats, 3 defining wins, a forward-looking 2027 trajectory sentence, and a 1-sentence executive summary quote.
5. Tone to apply: ${TONE_GUIDANCE[tone]}
6. Write like a real human colleague: keep sentences direct, plain, and natural. Never use em-dashes, en-dashes, or middle dots anywhere in your output. Use normal commas, periods, colons, or parentheses instead.

Return ONLY valid JSON matching this exact shape:
{
  "title": "string (e.g. 'Maya Lin 2026 Impact Dossier')",
  "period": "string (e.g. 'FY 2026')",
  "executiveSummary": "string (2-3 crisp sentences summarizing overall scope and impact)",
  "sections": [
    {
      "title": "string",
      "summary": "string (1 concise sentence)",
      "bullets": [
        {
          "id": "string (unique short id like 'b1')",
          "headline": "string",
          "detail": "string",
          "metric": "string (optional, omit if no metric applies)",
          "category": "string"
        }
      ]
    }
  ],
  "promotionSignals": ["string (3-4 concise calibration signals showing next-level scope)"],
  "unwrapped": {
    "archetype": "string",
    "archetypeTagline": "string",
    "headlineStatValue": "string (short visual value, e.g. '41%' or '$420k' or '7 Ships')",
    "headlineStatLabel": "string (short caption, e.g. 'Initial bundle reduction')",
    "secondaryStats": [
      { "label": "string", "value": "string" }
    ],
    "definingWins": ["string", "string", "string"],
    "nextYearTrajectory": "string",
    "executiveQuote": "string"
  }
}`;

    const userPrompt = `Author: ${authorName}
Role: ${role}
Requested Tone: ${tone}

Raw standup notes & work updates:
"""
${rawInput}
"""`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return Response.json(
        { error: "AI Gateway returned an empty response. Try again." },
        { status: 502 }
      );
    }

    const cleanedContent = content
      .replace(/\s*[—–]\s*/g, ", ")
      .replace(/\s*·\s*/g, ", ");
    const rawJson = JSON.parse(cleanedContent);
    const validated = DossierSchema.safeParse(rawJson);
    if (!validated.success) {
      return Response.json(
        { error: "Generated dossier had an unexpected format. Please retry." },
        { status: 502 }
      );
    }

    return Response.json({ dossier: validated.data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to generate dossier.";
    const isMissingGateway =
      message.toLowerCase().includes("api key") ||
      message.toLowerCase().includes("credentials");

    return Response.json(
      {
        error: isMissingGateway
          ? "Netlify AI Gateway is not active in this local environment yet. Deploy once to Netlify (or run `netlify dev` on a linked site) to enable zero-config AI."
          : message,
      },
      { status: isMissingGateway ? 503 : 500 }
    );
  }
};

export const config: Config = {
  path: "/api/generate",
};
