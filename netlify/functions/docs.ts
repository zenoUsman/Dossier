import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { z } from "zod";
import crypto from "node:crypto";

const SaveDocSchema = z.object({
  slug: z.string().trim().min(3).max(64).optional(),
  authorName: z.string().trim().min(1).max(80),
  role: z.string().trim().min(1).max(100),
  tone: z.enum([
    "performance-review",
    "manager-1on1",
    "resume-bullets",
    "year-in-review",
  ]),
  rawInput: z.string().trim().min(1).max(20000),
  dossier: z.record(z.string(), z.unknown()),
});

interface StoredDossier {
  slug: string;
  authorName: string;
  role: string;
  tone: string;
  rawInput: string;
  dossier: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface IndexEntry {
  slug: string;
  authorName: string;
  role: string;
  tone: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

const INDEX_KEY = "_index";
const docKey = (slug: string) => `doc:${slug}`;

function makeSlug(authorName: string): string {
  const base = authorName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
  const rand = crypto.randomBytes(3).toString("hex");
  return base ? `${base}-${rand}` : `dossier-${rand}`;
}

export default async (req: Request, context: Context) => {
  const slugParam = context.params?.slug;

  try {
    const store = getStore("brag-docs");

    if (req.method === "GET") {
      if (slugParam) {
        const doc = (await store.get(docKey(slugParam), {
          type: "json",
        })) as StoredDossier | null;

        if (!doc) {
          return Response.json({ error: "Dossier not found." }, { status: 404 });
        }
        return Response.json({ doc });
      }

      const index =
        ((await store.get(INDEX_KEY, { type: "json" })) as IndexEntry[] | null) ??
        [];
      return Response.json({ docs: index.slice(0, 12) });
    }

    if (req.method === "POST") {
      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return Response.json({ error: "Invalid JSON body." }, { status: 400 });
      }

      const parsed = SaveDocSchema.safeParse(body);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid payload." },
          { status: 400 }
        );
      }

      const { authorName, role, tone, rawInput, dossier } = parsed.data;
      const slug = parsed.data.slug ?? makeSlug(authorName);
      const now = new Date().toISOString();

      const existing = (await store.get(docKey(slug), {
        type: "json",
      })) as StoredDossier | null;

      const record: StoredDossier = {
        slug,
        authorName,
        role,
        tone,
        rawInput,
        dossier,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      await store.setJSON(docKey(slug), record);

      const title =
        typeof dossier.title === "string" && dossier.title.trim()
          ? dossier.title.trim()
          : `${authorName}'s Dossier`;

      const currentIndex =
        ((await store.get(INDEX_KEY, { type: "json" })) as IndexEntry[] | null) ??
        [];
      const nextIndex: IndexEntry[] = [
        {
          slug,
          authorName,
          role,
          tone,
          title,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        },
        ...currentIndex.filter((item) => item.slug !== slug),
      ].slice(0, 30);

      await store.setJSON(INDEX_KEY, nextIndex);

      return Response.json({ doc: record }, { status: 201 });
    }

    if (req.method === "DELETE" && slugParam) {
      await store.delete(docKey(slugParam));
      const currentIndex =
        ((await store.get(INDEX_KEY, { type: "json" })) as IndexEntry[] | null) ??
        [];
      const nextIndex = currentIndex.filter((item) => item.slug !== slugParam);
      await store.setJSON(INDEX_KEY, nextIndex);

      return Response.json({ deleted: true, slug: slugParam });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Storage operation failed.";
    return Response.json({ error: message }, { status: 500 });
  }
};

export const config: Config = {
  path: ["/api/docs", "/api/docs/:slug"],
};
