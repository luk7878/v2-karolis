import { readMySql, usesMySql } from "./mysqlContent";
import { supabaseUrl, publishableKey } from "./supabaseConfig";

export type ContentKind = "articles" | "projects";
export type ContentRow = Record<string, string | null>;

async function readContent(url: string): Promise<{
  data: ContentRow[];
  error: boolean;
}> {
  try {
    const response = await fetch(url, {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${publishableKey}`,
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) return { data: [], error: true };
    return { data: (await response.json()) as ContentRow[], error: false };
  } catch {
    return { data: [], error: true };
  }
}

async function readPublishedMySql(kind: ContentKind, slug?: string): Promise<{ data: ContentRow[]; error: boolean }> {
  try {
    return { data: await readMySql(kind, false, slug) as ContentRow[], error: false };
  } catch (error) {
    const code = (error as { code?: unknown })?.code;
    console.error("Tvariai MySQL read failed:", typeof code === "string" && /^[A-Z0-9_]+$/.test(code) ? code : "UNKNOWN");
    return { data: [], error: true };
  }
}

export function getPublishedContent(kind: ContentKind) {
  if (usesMySql()) return readPublishedMySql(kind);
  const url = new URL(`/rest/v1/${kind}`, supabaseUrl);
  url.searchParams.set("select", "*");
  url.searchParams.set("status", "eq.published");
  url.searchParams.set(
    "order",
    "published_at.desc.nullslast,created_at.desc",
  );

  return readContent(url.toString());
}

export async function getPublishedContentBySlug(
  kind: ContentKind,
  slug: string,
): Promise<{ data: ContentRow | null; error: boolean }> {
  if (usesMySql()) {
    const result = await readPublishedMySql(kind, slug);
    return { data: result.data[0] ?? null, error: result.error };
  }
  const url = new URL(`/rest/v1/${kind}`, supabaseUrl);
  url.searchParams.set("select", "*");
  url.searchParams.set("slug", `eq.${slug}`);
  url.searchParams.set("status", "eq.published");
  url.searchParams.set("limit", "1");

  const result = await readContent(url.toString());
  return { data: result.data[0] || null, error: result.error };
}
