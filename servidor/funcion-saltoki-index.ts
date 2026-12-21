import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import nodemailer from "npm:nodemailer@6.9.16";

// Ecomax Equipo · envío de la solicitud de financiación a Saltoki (financia@saltoki.es)
// El correo sale de la cuenta de Gmail de Marga. La contraseña NO está en la app ni en el repositorio:
// es un secreto del servidor (Supabase → Edge Functions → Secrets):
//   GMAIL_APP_PASS = contraseña de aplicación de Google (16 letras) de margaecomax@gmail.com
//   GMAIL_USER     = (opcional) cuenta que envía; por defecto margaecomax@gmail.com
//   SALTOKI_TO     = (opcional) destinatario; por defecto financia@saltoki.es
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const fail = (code: string, m: string, s = 400) => json({ error: m, code }, s);
const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(URL_SB, SRK, { auth: { persistSession: false, autoRefreshToken: false } });
const ROLES = ["oficina", "direccion"];
const BUCKET = "eq-archivos";
const USER = (Deno.env.get("GMAIL_USER") || "margaecomax@gmail.com").trim();
const PASS = (Deno.env.get("GMAIL_APP_PASS") || "").replace(/\s+/g, "");
const TO = (Deno.env.get("SALTOKI_TO") || "financia@saltoki.es").trim();
const MAX = 20 * 1024 * 1024;

const transporte = () => nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: USER, pass: PASS } });

async function caller(req: Request) {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return null;
  const { data: p } = await admin.from("profiles").select("id,empresa_id,nombre,rol,activo").eq("id", data.user.id).maybeSingle();
  return p && p.activo ? p : null;
}
const limpio = (v: unknown, n = 200) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, n);
const eur = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
const escH = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return fail("metodo", "Método no permitido", 405);
  let b: any = {};
  try { b = await req.json(); } catch (_) { return fail("datos", "Datos no válidos"); }

  // Estado del envío: dice si falta la clave y prueba la conexión con Gmail (sin enviar nada)
  if (b.accion === "estado") {
    if (!PASS) return json({ ok: false, code: "sin_clave" });
    try { await transporte().verify(); return json({ ok: true }); }
    catch (e) { return json({ ok: false, code: "gmail", error: String((e as Error)?.message || e).slice(0, 160) }); }
  }

  const p = await caller(req);
  if (!p) return fail("sesion", "Sesión no válida. Vuelve a entrar en la app.", 401);
  if (!ROLES.includes(p.rol)) return fail("permiso", "Solo oficina o dirección pueden enviar la financiación a Saltoki.", 403);
  if (!PASS) return fail("sin_clave", "Falta activar el envío: hay que guardar la contraseña de aplicación de Gmail en el servidor.", 409);

  const id = Number(b.id);
  if (!Number.isFinite(id)) return fail("datos", "Falta el expediente.");
  const { data: row, error: er } = await admin.from("eq_exp").select("id,data").eq("id", id).eq("empresa_id", p.empresa_id).maybeSingle();
  if (er || !row) return fail("exp", "No se encuentra el expediente.", 404);
  const x: any = row.data || {};

  const f = { nombre: limpio(b.nombre), dni: limpio(b.dni, 20), importe: Number(b.importe) || 0, cuotas: limpio(b.cuotas, 80), tel: limpio(b.tel, 40), firma: limpio(b.firma, 80) };
  if (!f.nombre || !f.dni || !(f.importe > 0) || !f.cuotas || !f.tel) return fail("datos", "Faltan datos de la ficha (nombre, DNI, importe, cuotas o teléfono).");

  // Solo se adjuntan archivos que son de este expediente (DNI de financiación y el PDF del presupuesto)
  const propios = new Map<string, any>();
  for (const q of (x.files || [])) if (q && q.fid) propios.set(String(q.fid), q);
  const presFid = x.pres && x.pres.fid ? String(x.pres.fid) : "";
  const pedidos: { fid: string; n: string }[] = Array.isArray(b.files) ? b.files.slice(0, 8) : [];
  if (!pedidos.length) return fail("datos", "No hay archivos para adjuntar.");
  const adj: { filename: string; content: Uint8Array; contentType?: string }[] = [];
  let total = 0;
  for (const q of pedidos) {
    const fid = String(q?.fid || "");
    if (!/^f[a-z0-9]+$/i.test(fid)) return fail("archivos", "Archivo no válido.");
    const meta = propios.get(fid);
    const esDni = meta && String(meta.cat || "").startsWith("Financiación · DNI");
    if (!esDni && fid !== presFid) return fail("archivos", "Algún archivo aún no está guardado en el servidor. Espera unos segundos y vuelve a pulsar «Enviar».", 409);
    const { data: blob, error: e2 } = await admin.storage.from(BUCKET).download(p.empresa_id + "/" + fid);
    if (e2 || !blob) return fail("archivos", "No se ha podido leer el archivo «" + limpio(q?.n || fid) + "» del servidor.", 502);
    const buf = new Uint8Array(await blob.arrayBuffer());
    total += buf.length;
    if (total > MAX) return fail("archivos", "Los archivos ocupan demasiado (máximo 20 MB en total).", 413);
    adj.push({ filename: limpio(q?.n || meta?.n || fid, 150).replace(/[\\/:*?"<>|]/g, "") || fid, content: buf, contentType: meta?.t || blob.type || undefined });
  }

  const asunto = "Solicitud de financiación · " + f.nombre + " · " + eur(f.importe);
  const lineas = [
    "Hola,", "", "Os enviamos una solicitud de financiación:", "",
    "Nombre: " + f.nombre, "DNI: " + f.dni, "Importe: A financiar " + eur(f.importe), "Cuotas: " + f.cuotas, "Teléfono de contacto: " + f.tel, "",
    "Adjuntamos el DNI del cliente y el presupuesto.", "", "Un saludo,", ...(f.firma ? [f.firma] : []), "Ecomax Energía",
  ];
  const html = "<div style=\"font-family:Arial,sans-serif;font-size:14px;color:#1b2b4b\">" + lineas.map((l) => {
    const m = l.match(/^(Nombre|DNI|Importe|Cuotas|Teléfono de contacto): (.*)$/);
    return m ? "<b>" + m[1] + ":</b> " + escH(m[2]) + "<br>" : (l ? escH(l) + "<br>" : "<br>");
  }).join("") + "</div>";
  try {
    const r = await transporte().sendMail({ from: { name: f.firma ? f.firma + " · Ecomax Energía" : "Ecomax Energía", address: USER }, to: TO, subject: asunto, text: lineas.join("\n"), html, attachments: adj });
    return json({ ok: true, para: TO, de: USER, id: r.messageId || null, adjuntos: adj.map((a) => a.filename) });
  } catch (e) {
    const m = String((e as Error)?.message || e);
    if (/535|Username and Password not accepted|Invalid login|EAUTH/i.test(m)) return fail("gmail_clave", "Gmail no acepta la contraseña de aplicación. Hay que crear una nueva y guardarla en el servidor.", 502);
    return fail("gmail", "Gmail no ha podido enviar el correo: " + m, 502);
  }
});
