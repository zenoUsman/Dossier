<p align="left">
  <img src="public/favicon.svg" width="56" height="56" alt="Dossier doodle icon" />
</p>

# Dossier

**Turn messy standups, Slack updates, and Jira notes into a calibration-ready Brag Doc and a 2026 Year in Review.**

Built for **Netlify Unwrapped (Week 2: Work Tools and Year in Review)** using **Netlify AI Gateway** and **Netlify Blobs**.

---

## What It Does

Most people forget half of what they shipped by the time performance reviews or year-end reflections roll around. Their real proof of work is buried in scattered standup messages, PR descriptions, and weekly notes.

**Dossier** turns those raw notes into two structured deliverables in one step:

1. **An Editable Brag Doc**
   - Organizes your work into clear thematic sections with STAR-style impact bullets and extracted metrics.
   - Highlights calibration and next-level scope signals for promotion packets or manager 1:1s.
   - Lets you edit headlines, details, and metrics inline, add or remove wins, copy clean Markdown, or print directly to PDF.

2. **A 2026 Work Unwrapped Card**
   - Generates your 2026 work archetype, headline impact metric, secondary stats, defining wins, and 2027 trajectory.
   - Includes a one-click recap copy button for Slack, LinkedIn, or self-reviews.

3. **Permanent Share Links**
   - Save any dossier to **Netlify Blobs** to get a clean shareable link (`/doc/:slug`) and browse previously saved dossiers from the header drawer.

---

## Key Features

- **Zero-login instant demo:** Opens directly on a live, interactive sample dossier with 3 realistic persona presets (Senior Frontend Engineer, Product Manager, Indie Founder).
- **4 writing styles:** Switch between *Performance review*, *Manager 1:1*, *Resume bullets*, and *2026 Unwrapped*.
- **Inline editing:** Refine any AI-generated win directly on the document before saving or exporting.
- **Export anywhere:** Copy as Markdown (ready for Notion, Google Docs, or GitHub) or use clean print-to-PDF styling.

---

## Tech Stack and Netlify Primitives

| Layer | Technology |
| :--- | :--- |
| **AI Synthesis** | **Netlify AI Gateway** via `openai` SDK in `netlify/functions/generate.ts` (zero-config, no manual API keys required) |
| **Persistence** | **Netlify Blobs** via `@netlify/blobs` (`getStore("brag-docs")`) |
| **Backend API** | **Netlify Functions** (`@netlify/functions` v2 Web Request/Response handlers) |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Zod validation |
| **Local Platform Dev** | `@netlify/vite-plugin` |

---

## Project Structure

```text
netlify/
  functions/
    generate.ts                             # POST /api/generate (Netlify AI Gateway)
    docs.ts                                 # GET/POST/DELETE /api/docs (Netlify Blobs)
public/
  favicon.svg                               # Hand-drawn doodle "D" app icon & favicon
src/
  components/
    BragDocView.tsx                         # Editable editorial Brag Doc sheet
    UnwrappedView.tsx                       # 2026 Work Unwrapped poster spread
  data/
    samples.ts                              # Sample standup logs & initial preview dossier
  lib/
    markdown.ts                             # Markdown exporter
  types/
    dossier.ts                              # Shared TypeScript types
  App.tsx                                   # Main workspace & /doc/:slug viewer
```

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the local dev server to preview the UI:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

> **Note:** Netlify AI Gateway activates automatically once your site has been deployed to Netlify at least once. After linking your site, run `npx netlify-cli dev` locally to test live AI synthesis and blob saves against your Netlify environment.

---

## Deploying to Netlify

Push this repository to GitHub and import it in the Netlify dashboard, or deploy straight from the CLI:

```bash
npx netlify-cli init
npx netlify-cli deploy --prod
```

Netlify will automatically:
1. Build the Vite app (`npm run build`).
2. Enable **Netlify Blobs** for `/api/docs` and shareable `/doc/:slug` links.
3. Enable **Netlify AI Gateway** for `/api/generate` with zero API key setup.
