// Envía notificaciones push del dashboard Equipo DXD (anuncios, eventos y cumpleaños) y sube portadas.
// Las claves VAPID se generan y guardan en el servidor la primera vez; la privada nunca sale de aquí.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const b64u = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function cfg(key: string): Promise<string | null> {
  const { data } = await db.from("equipo_config").select("value").eq("key", key).maybeSingle();
  return data?.value ?? null;
}
async function vapid(): Promise<{ pub: string; priv: string }> {
  let pub = await cfg("vapid_public"), priv = await cfg("vapid_private");
  if (!pub || !priv) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const raw = await crypto.subtle.exportKey("raw", kp.publicKey);
    const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
    await db.from("equipo_config").upsert([{ key: "vapid_public", value: b64u(raw) }, { key: "vapid_private", value: jwk.d! }], { onConflict: "key", ignoreDuplicates: true });
    pub = await cfg("vapid_public"); priv = await cfg("vapid_private");
  }
  return { pub: pub!, priv: priv! };
}
async function sesion(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token || "")) return null;
  const { data } = await db.from("equipo_sessions").select("username, created_at, equipo_users(is_admin)").eq("token", token).maybeSingle();
  if (!data || Date.now() - new Date(data.created_at).getTime() > 30 * 864e5) return null;
  return { username: data.username as string, is_admin: !!(data as any).equipo_users?.is_admin };
}
async function enviar(payload: Record<string, unknown>, filtro?: (u: string) => boolean) {
  const v = await vapid();
  webpush.setVapidDetails("mailto:equipo@dxd.cl", v.pub, v.priv);
  const { data: subs } = await db.from("equipo_push_subs").select("endpoint, username, p256dh, auth");
  let ok = 0, fallidas = 0;
  for (const s of subs || []) {
    if (filtro && !filtro(s.username)) continue;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 86400 });
      ok++;
    } catch (e: any) {
      fallidas++;
      if (e?.statusCode === 404 || e?.statusCode === 410) await db.from("equipo_push_subs").delete().eq("endpoint", s.endpoint);
    }
  }
  return { enviadas: ok, fallidas };
}
const KIND: Record<string, string> = { anuncio: "Anuncio", evento: "Evento", team_building: "Team building", celebracion: "Celebración" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const action = body.action || new URL(req.url).searchParams.get("action") || "vapid";

    if (action === "vapid") return json({ publicKey: (await vapid()).pub });

    if (action === "anuncio") {
      const s = await sesion(body.token);
      if (!s || !s.is_admin) return json({ error: "sin_permiso" }, 403);
      const { data: a } = await db.from("equipo_anuncios").select("*").eq("id", body.id).maybeSingle();
      if (!a) return json({ error: "no_existe" }, 404);
      if (a.pushed_at) return json({ ya_enviado: true });
      await db.from("equipo_anuncios").update({ pushed_at: new Date().toISOString() }).eq("id", a.id);
      const r = await enviar({ title: (KIND[a.kind] || "Anuncio") + ": " + a.title, body: (a.body || "").slice(0, 160), tag: "anuncio-" + a.id, url: "#/anuncios", image: a.cover_url || undefined });
      return json(r);
    }

    if (action === "portada") {
      const s = await sesion(body.token);
      if (!s || !s.is_admin) return json({ error: "sin_permiso" }, 403);
      const m = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.data || "");
      if (!m) return json({ error: "formato_invalido" }, 400);
      const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
      if (bytes.length > 3 * 1024 * 1024) return json({ error: "muy_grande" }, 413);
      const ext = m[2] === "jpeg" ? "jpg" : m[2];
      const path = new Date().toISOString().slice(0, 7) + "/" + crypto.randomUUID() + "." + ext;
      const up = await db.storage.from("equipo-portadas").upload(path, bytes, { contentType: m[1], upsert: false, cacheControl: "31536000" });
      if (up.error) return json({ error: up.error.message }, 500);
      return json({ url: db.storage.from("equipo-portadas").getPublicUrl(path).data.publicUrl });
    }

    if (action === "prueba") {
      const s = await sesion(body.token);
      if (!s) return json({ error: "no_session" }, 401);
      return json(await enviar({ title: "Notificaciones activadas", body: "Así te llegarán los anuncios, eventos y cumpleaños del equipo.", tag: "prueba", url: "#/anuncios" }, (u) => u === s.username));
    }

    if (action === "cumpleanos") {
      const secret = await cfg("cron_secret");
      if (!secret || body.secret !== secret) return json({ error: "sin_permiso" }, 403);
      const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      const [, mm, dd] = hoy.split("-");
      const { data: fichas } = await db.from("equipo_fichas").select("username, full_name, birthday").not("birthday", "is", null);
      const hoyCumplen = (fichas || []).filter((f) => f.birthday.slice(5, 7) === mm && f.birthday.slice(8, 10) === dd);
      let total = 0;
      for (const f of hoyCumplen) {
        const { error } = await db.from("equipo_push_log").insert({ day: hoy, username: f.username });
        if (error) continue; // ya se avisó hoy
        const nombre = (f.full_name || f.username).split(" ")[0];
        const r = await enviar({ title: "Hoy está de cumpleaños " + nombre, body: "Pasa a saludar a " + (f.full_name || f.username) + " y revisa sus ideas de regalo.", tag: "cumple-" + f.username + "-" + hoy, url: "#/cumpleanos" }, (u) => u !== f.username);
        total += r.enviadas;
      }
      return json({ cumpleaneros: hoyCumplen.length, enviadas: total });
    }
    return json({ error: "accion_desconocida" }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
