import { FORMS, SENDABLE, readSubmission } from "./forms.js";
import { formPage, thanksPage, messagePage } from "./pages.js";
import { adminPage, loginPage } from "./admin.js";

const STAGES = ["new", "call", "design", "build", "live", "lost"];
const COOKIE = "bd_admin";
const SESSION_DAYS = 30;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    try {
      if (path === "/start") return publicInquiry(request, env);
      if (path.startsWith("/f/")) return clientForm(request, env, path.slice(3));
      if (path === "/admin/login") return login(request, env);
      if (path === "/admin/logout") return logout();
      if (path === "/admin" || path.startsWith("/admin/")) {
        if (!(await isAdmin(request, env))) {
          return request.method === "GET" ? html(loginPage()) : new Response("Unauthorized", { status: 401 });
        }
        if (path === "/admin") return html(adminPage(), { "cache-control": "no-store" });
        const preview = path.match(/^\/admin\/preview\/(\w+)$/);
        if (preview && FORMS[preview[1]]) return html(formPage(FORMS[preview[1]], { action: "#", preview: true, client: { name: "Client Name" } }));
        return new Response("Not found", { status: 404 });
      }
      if (path.startsWith("/api/admin/")) {
        if (!(await isAdmin(request, env))) return json({ error: "Not signed in" }, 401);
        if (request.method !== "GET" && !request.headers.get("content-type")?.includes("application/json")) {
          return json({ error: "Expected JSON" }, 415); // also blocks cross-site form posts
        }
        return adminApi(request, env, path.slice("/api/admin/".length), url);
      }
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(err);
      return path.startsWith("/api/") ? json({ error: "Something went wrong" }, 500) : html(messagePage("Something went wrong", "Please try again in a minute."), {}, 500);
    }
  },
};

// ---------- Public forms ----------

async function publicInquiry(request, env) {
  const form = FORMS.inquiry;
  if (request.method === "GET") {
    return html(new URL(request.url).searchParams.has("sent") ? thanksPage(form) : formPage(form, { action: "/start" }));
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const data = await request.formData();
  if (data.get("company_site")) return html(thanksPage(form)); // honeypot: bots fill every field
  const { answers, values, errors } = readSubmission(form, data);
  if (Object.keys(errors).length) return html(formPage(form, { action: "/start", values, errors }), {}, 422);

  const email = values.email.toLowerCase();
  const snippet = values.message || `${values.business} · ${values.city}`;
  // Same email as an existing client? Keep it in their thread, like an email reply.
  let thread = await env.DB.prepare("SELECT id FROM threads WHERE email = ? ORDER BY id DESC LIMIT 1").bind(email).first();
  if (thread) {
    await env.DB.prepare("UPDATE threads SET unread = 1, archived = 0, last_subject = ?, last_snippet = ?, updated_at = datetime('now') WHERE id = ?")
      .bind("New inquiry", snippet.slice(0, 200), thread.id).run();
  } else {
    thread = await env.DB.prepare(
      "INSERT INTO threads (name, business, email, phone, instagram, last_subject, last_snippet) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id",
    ).bind(values.name, values.business, email, values.phone || null, values.instagram || null, "New inquiry", snippet.slice(0, 200)).first();
  }
  await addMessage(env, thread.id, "submission", "inquiry", "New inquiry", { answers });
  return redirectThanks("/start");
}

async function clientForm(request, env, rest) {
  const token = rest.split("/")[0];
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return html(messagePage("Link not found", "Double-check the link, or message me for a new one."), {}, 404);
  const link = await env.DB.prepare(
    "SELECT l.token, l.form_key, l.submitted_at, t.id AS thread_id, t.name FROM form_links l JOIN threads t ON t.id = l.thread_id WHERE l.token = ?",
  ).bind(token).first();
  const form = link && FORMS[link.form_key];
  if (!form) return html(messagePage("Link not found", "This link may have expired. Message me and I'll send a new one."), {}, 404);

  const action = `/f/${token}`;
  if (new URL(request.url).searchParams.has("sent")) return html(thanksPage(form));
  const note = link.submitted_at && link.form_key !== "revision"
    ? "You've already sent this one. Thank you! Sending it again adds your new answers."
    : null;
  if (request.method === "GET") return html(formPage(form, { action, client: link, note }));
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const data = await request.formData();
  if (data.get("company_site")) return html(thanksPage(form));
  const { answers, values, errors } = readSubmission(form, data);
  if (Object.keys(errors).length) return html(formPage(form, { action, values, errors, client: link, note }), {}, 422);

  await env.DB.batch([
    env.DB.prepare("UPDATE form_links SET submitted_at = datetime('now') WHERE token = ?").bind(token),
    env.DB.prepare("UPDATE threads SET unread = 1, archived = 0, last_subject = ?, last_snippet = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(`${form.title} completed`, firstAnswer(answers), link.thread_id),
  ]);
  await addMessage(env, link.thread_id, "submission", link.form_key, `${form.title} completed`, { answers });
  return redirectThanks(action);
}

function firstAnswer(answers) {
  for (const s of answers) for (const r of s.rows) {
    const a = Array.isArray(r.a) ? r.a.join(", ") : r.a;
    if (a && a.length > 20) return a.slice(0, 200);
  }
  return "";
}

// POST → redirect → GET, so a refresh doesn't resubmit.
const redirectThanks = (path) => new Response(null, { status: 303, headers: { location: `${path}?sent=1` } });

// ---------- Admin API ----------

async function adminApi(request, env, route, url) {
  const m = request.method;
  const parts = route.split("/");

  if (route === "threads" && m === "GET") return listThreads(env, url);
  if (route === "threads" && m === "POST") {
    const b = await body(request);
    if (!b.name?.trim()) return json({ error: "Name is required" }, 400);
    const t = await env.DB.prepare(
      "INSERT INTO threads (name, business, email, phone, instagram, unread, last_subject, last_snippet) VALUES (?, ?, ?, ?, ?, 0, 'New client', 'Added by you') RETURNING id",
    ).bind(clip(b.name), clip(b.business), clip(b.email)?.toLowerCase() || null, clip(b.phone), clip(b.instagram)).first();
    await addMessage(env, t.id, "note", null, "Client added", { text: "You added this client." });
    return json({ id: t.id });
  }

  const id = Number(parts[1]);
  if (parts[0] !== "threads" || !Number.isInteger(id)) return json({ error: "Not found" }, 404);
  const thread = await env.DB.prepare("SELECT * FROM threads WHERE id = ?").bind(id).first();
  if (!thread) return json({ error: "Not found" }, 404);

  if (parts.length === 2 && m === "GET") {
    if (thread.unread) await env.DB.prepare("UPDATE threads SET unread = 0 WHERE id = ?").bind(id).run();
    const [msgs, links] = await env.DB.batch([
      env.DB.prepare("SELECT id, kind, form_key, subject, body, created_at FROM messages WHERE thread_id = ? ORDER BY created_at, id").bind(id),
      env.DB.prepare("SELECT token, form_key, created_at, submitted_at FROM form_links WHERE thread_id = ? ORDER BY created_at").bind(id),
    ]);
    return json({
      thread: { ...thread, unread: 0 },
      messages: msgs.results.map((r) => ({ ...r, body: JSON.parse(r.body) })),
      links: links.results.map((l) => ({ ...l, url: `${url.origin}/f/${l.token}` })),
    });
  }
  if (parts.length === 2 && m === "PATCH") {
    const b = await body(request);
    const sets = [], vals = [];
    for (const k of ["starred", "unread", "archived"]) if (k in b) { sets.push(`${k} = ?`); vals.push(b[k] ? 1 : 0); }
    if ("stage" in b && STAGES.includes(b.stage)) { sets.push("stage = ?"); vals.push(b.stage); }
    for (const k of ["name", "business", "email", "phone", "instagram"]) if (k in b) { sets.push(`${k} = ?`); vals.push(clip(b[k])); }
    if (sets.length) await env.DB.prepare(`UPDATE threads SET ${sets.join(", ")} WHERE id = ?`).bind(...vals, id).run();
    return json({ ok: true });
  }
  if (parts.length === 2 && m === "DELETE") {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM messages WHERE thread_id = ?").bind(id),
      env.DB.prepare("DELETE FROM form_links WHERE thread_id = ?").bind(id),
      env.DB.prepare("DELETE FROM threads WHERE id = ?").bind(id),
    ]);
    return json({ ok: true });
  }
  if (parts[2] === "notes" && m === "POST") {
    const text = clip((await body(request)).text, 5000);
    if (!text) return json({ error: "Note is empty" }, 400);
    await addMessage(env, id, "note", null, "Note", { text });
    await touch(env, id, "Note", text);
    return json({ ok: true });
  }
  if (parts[2] === "links" && m === "POST") {
    const key = (await body(request)).form;
    if (!SENDABLE.includes(key)) return json({ error: "Unknown form" }, 400);
    const token = randomToken();
    await env.DB.prepare("INSERT INTO form_links (token, thread_id, form_key) VALUES (?, ?, ?)").bind(token, id, key).run();
    const link = `${url.origin}/f/${token}`;
    await addMessage(env, id, "form_sent", key, `${FORMS[key].title} sent`, { token });
    await touch(env, id, `${FORMS[key].title} sent`, "Waiting on client");
    const first = thread.name.split(" ")[0];
    return json({ url: link, message: FORMS[key].sendMessage.replace("{first}", first).replace("{link}", link) });
  }
  if (parts[2] === "links" && parts[3] && m === "DELETE") {
    await env.DB.prepare("DELETE FROM form_links WHERE token = ? AND thread_id = ?").bind(parts[3], id).run();
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}

async function listThreads(env, url) {
  const folder = url.searchParams.get("folder") || "inbox";
  const q = (url.searchParams.get("q") || "").trim();
  const stage = url.searchParams.get("stage");
  const where = [], vals = [];
  const waiting = "EXISTS (SELECT 1 FROM form_links l WHERE l.thread_id = t.id AND l.submitted_at IS NULL)";
  if (folder === "archived") where.push("t.archived = 1");
  else where.push("t.archived = 0");
  if (folder === "unread") where.push("t.unread = 1");
  if (folder === "starred") where.push("t.starred = 1");
  if (folder === "waiting") where.push(waiting);
  if (STAGES.includes(stage)) { where.push("t.stage = ?"); vals.push(stage); }
  if (q) {
    where.push("(t.name LIKE ? OR t.business LIKE ? OR t.email LIKE ? OR t.instagram LIKE ?)");
    const like = `%${q.replace(/[%_]/g, "")}%`;
    vals.push(like, like, like, like);
  }
  const [rows, counts] = await env.DB.batch([
    env.DB.prepare(
      `SELECT t.id, t.name, t.business, t.stage, t.starred, t.unread, t.last_subject, t.last_snippet, t.updated_at, ${waiting} AS waiting
       FROM threads t WHERE ${where.join(" AND ")} ORDER BY t.updated_at DESC, t.id DESC LIMIT 200`,
    ).bind(...vals),
    env.DB.prepare(
      `SELECT
        SUM(archived = 0) AS inbox, SUM(archived = 0 AND unread = 1) AS unread,
        SUM(archived = 0 AND starred = 1) AS starred, SUM(archived = 0 AND ${waiting.replaceAll("t.id", "threads.id")}) AS waiting,
        SUM(archived = 1) AS archived FROM threads`,
    ),
  ]);
  const c = counts.results[0] || {};
  for (const k in c) c[k] = c[k] || 0;
  return json({ threads: rows.results, counts: c });
}

async function addMessage(env, threadId, kind, formKey, subject, data) {
  await env.DB.prepare("INSERT INTO messages (thread_id, kind, form_key, subject, body) VALUES (?, ?, ?, ?, ?)")
    .bind(threadId, kind, formKey, subject, JSON.stringify(data)).run();
}

const touch = (env, id, subject, snippet) =>
  env.DB.prepare("UPDATE threads SET last_subject = ?, last_snippet = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(subject, String(snippet).slice(0, 200), id).run();

// ---------- Auth: one password (the ADMIN_PASSWORD secret), signed cookie ----------

async function login(request, env) {
  if (request.method !== "POST") return Response.redirect(new URL("/admin", request.url), 303);
  if (!env.ADMIN_PASSWORD) return html(loginPage("ADMIN_PASSWORD isn't set yet. Run: npx wrangler secret put ADMIN_PASSWORD"), {}, 500);
  const pw = String((await request.formData()).get("password") || "");
  if (!(await safeEqual(pw, env.ADMIN_PASSWORD))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return html(loginPage("That password didn't match."), {}, 401);
  }
  const exp = Date.now() + SESSION_DAYS * 864e5;
  const value = `${exp}.${await sign(String(exp), env.ADMIN_PASSWORD)}`;
  return new Response(null, {
    status: 303,
    headers: {
      location: "/admin",
      "set-cookie": `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`,
    },
  });
}

const logout = () =>
  new Response(null, { status: 303, headers: { location: "/admin", "set-cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` } });

async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const raw = (request.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  if (!raw) return false;
  const [exp, sig] = raw.slice(COOKIE.length + 1).split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await sign(exp, env.ADMIN_PASSWORD));
}

async function sign(msg, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("bd-admin:" + msg));
  return b64url(new Uint8Array(mac));
}

async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

// ---------- Helpers ----------

const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const randomToken = () => b64url(crypto.getRandomValues(new Uint8Array(18)));
const clip = (v, n = 300) => (v == null ? null : String(v).trim().slice(0, n) || null);
const body = async (req) => { try { return (await req.json()) || {}; } catch { return {}; } };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const SECURITY = { "x-frame-options": "DENY", "referrer-policy": "same-origin", "x-content-type-options": "nosniff" };
const html = (s, headers = {}, status = 200) => new Response(s, { status, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY, ...headers } });
