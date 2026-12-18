import { createClient } from "@supabase/supabase-js";
import { supabaseUrl, publishableKey } from "../../../../lib/supabaseConfig";
import { contentPayload, deleteMySql, readMySql, usesMySql, writeMySql } from "../../../../lib/mysqlContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const respond = (body: object, status = 200) => Response.json(body, {
  status, headers: { "Cache-Control": "private, no-store" },
});
const fail = (error: string, status: number) => respond({ error }, status);

async function handle(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) return fail("Prisijunkite iš naujo.", 401);
  const kind = new URL(request.url).searchParams.get("kind");
  if (kind !== "articles" && kind !== "projects") return fail("Netinkamas turinio tipas.", 400);
  const client = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) return fail("Prisijunkite iš naujo.", 401);
  const { data: profile } = await client.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  if (profile?.is_admin !== true) return fail("Reikalingos administratoriaus teisės.", 403);
  const mysql = usesMySql();
  if (request.method === "GET") {
    if (mysql) return respond({ data: await readMySql(kind, true) });
    const result = await client.from(kind).select("*").order("updated_at", { ascending: false });
    return result.error ? fail("Nepavyko įkelti įrašų.", 502) : respond({ data: result.data });
  }
  const id = new URL(request.url).searchParams.get("id");
  if ((request.method !== "POST" || id !== null) && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id || "")) {
    return fail("Netinkamas įrašo ID.", 400);
  }
  if (request.method === "DELETE" && id) {
    if (mysql) return await deleteMySql(kind, id) ? respond({ ok: true }) : fail("Įrašas nerastas.", 404);
    const result = await client.from(kind).delete().eq("id", id);
    return result.error ? fail("Nepavyko ištrinti įrašo.", 502) : respond({ ok: true });
  }
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object" || Array.isArray(input)) return fail("Netinkami įrašo duomenys.", 400);
  const values = contentPayload(kind, input);
  if (!values) return fail("Patikrinkite įrašo duomenis ir nuorodos pavadinimą.", 400);
  if (mysql) return await writeMySql(kind, values, id) ? respond({ ok: true }) : fail("Įrašas nerastas.", 404);
  const original = {
    ...values,
    featured: values.featured === undefined ? undefined : Boolean(values.featured),
    scheduled_at: typeof values.scheduled_at === "string" ? values.scheduled_at.replace(" ", "T") + "Z" : null,
    published_at: typeof values.published_at === "string" ? values.published_at.replace(" ", "T") + "Z" : null,
  };
  const result = id ? await client.from(kind).update(original).eq("id", id) : await client.from(kind).insert(original);
  return result.error ? fail("Nepavyko išsaugoti įrašo.", 502) : respond({ ok: true });
}

async function run(request: Request) {
  try {
    return await handle(request);
  } catch (error) {
    if ((error as { code?: string })?.code === "ER_DUP_ENTRY") return fail("Tokia įrašo nuoroda jau naudojama.", 409);
    return fail("Turinio saugykla laikinai nepasiekiama.", 503);
  }
}
export const GET = run;
export const POST = run;
export const PATCH = run;
export const DELETE = run;
