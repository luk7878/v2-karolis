import { randomUUID } from "node:crypto";
import { createPool, type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";
import type { ContentKind } from "./contentData";

const shared = "slug title_lt title_en image_url seo_title_lt seo_title_en seo_description_lt seo_description_en social_image_url";
const fields = {
  articles: (shared + " excerpt_lt excerpt_en content_lt content_en").split(" "),
  projects: (shared + " summary_lt summary_en description_lt description_en goal_lt goal_en audience_lt audience_en activities_lt activities_en outcomes_lt outcomes_en programme project_year project_code partner_name gallery_urls document_links").split(" "),
};
export const usesMySql = () => process.env.CONTENT_BACKEND === "mysql";
let pool: Pool | undefined;

function db() {
  if (!pool) {
    const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
    const uri = process.env.DATABASE_URL;
    const managed = uri && /^mysql:\/\//i.test(uri) ? new URL(uri) : null;
    const host = managed?.hostname || DB_HOST;
    const user = managed ? decodeURIComponent(managed.username) : DB_USER;
    const password = managed ? decodeURIComponent(managed.password) : DB_PASSWORD;
    const database = managed ? decodeURIComponent(managed.pathname.slice(1)) : DB_NAME;
    if (!host || !user || !password || !database) throw Object.assign(new Error("Missing MySQL configuration"), { code: "MYSQL_CONFIG_MISSING" });
    pool = createPool({
      host, port: Number((managed ? managed.port : DB_PORT) || 3306), user,
      password, database, charset: "utf8mb4",
      dateStrings: true, timezone: "Z", connectionLimit: 4, queueLimit: 16,
    });
  }
  return pool;
}
const column = (name: string) => "\x60" + name + "\x60";
type SqlValue = string | number | null;

export async function readMySql(kind: ContentKind, admin = false, slug?: string) {
  const [rows] = await db().execute<RowDataPacket[]>(
    "SELECT * FROM " + column(kind) +
    (admin ? " ORDER BY updated_at DESC" :
      " WHERE status = 'published' AND (scheduled_at IS NULL OR scheduled_at <= UTC_TIMESTAMP(6))" +
      (slug === undefined ? " ORDER BY COALESCE(published_at, scheduled_at, created_at) DESC, created_at DESC, id" : " AND slug = ? LIMIT 1")),
    slug === undefined ? [] : [slug],
  );
  return rows.map(row => {
    const result = { ...row };
    for (const key of ["scheduled_at", "published_at", "created_at", "updated_at"]) {
      if (typeof result[key] === "string") result[key] = result[key].replace(" ", "T") + "Z";
    }
    if (kind === "projects") result.featured = Boolean(result.featured);
    return result;
  });
}

function date(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(value)) return null;
  const parsed = new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : value + "Z");
  if (!Number.isFinite(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 23).replace("T", " ");
}

export function contentPayload(kind: ContentKind, input: Record<string, unknown>) {
  const values: Record<string, SqlValue> = {};
  for (const key of fields[kind]) {
    const value = input[key];
    if (typeof value !== "string" || value.length > 500_000) return null;
    values[key] = value;
  }
  if (typeof values.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug) || values.slug.length > 191) return null;
  if (input.status !== "draft" && input.status !== "published") return null;
  const scheduled = date(input.scheduled_at);
  if (input.scheduled_at && !scheduled) return null;
  values.status = input.status;
  values.scheduled_at = scheduled;
  values.published_at = input.status === "published" && !scheduled ? date(new Date().toISOString()) : null;
  if (kind === "projects") values.featured = input.featured === true ? 1 : 0;
  return values;
}

export async function writeMySql(kind: ContentKind, values: Record<string, SqlValue>, id: string | null) {
  const cols = Object.keys(values);
  if (id) {
    const [result] = await db().execute<ResultSetHeader>(
      "UPDATE " + column(kind) + " SET " + cols.map(key => column(key) + " = ?").join(", ") +
      ", updated_at = UTC_TIMESTAMP(6) WHERE id = ?", [...Object.values(values), id],
    );
    return result.affectedRows > 0;
  }
  await db().execute(
    "INSERT INTO " + column(kind) + " (id, created_at, updated_at, " + cols.map(column).join(", ") +
    ") VALUES (?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), " + cols.map(() => "?").join(", ") + ")",
    [randomUUID(), ...Object.values(values)],
  );
  return true;
}

export async function deleteMySql(kind: ContentKind, id: string) {
  const [result] = await db().execute<ResultSetHeader>("DELETE FROM " + column(kind) + " WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
