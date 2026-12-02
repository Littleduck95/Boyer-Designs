// The admin inbox: one page, laid out like an email client.
import { FORMS, SENDABLE } from "./forms.js";
import { esc } from "./pages.js";

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">';

const BASE_CSS = `
:root { --cream:#FBF6EF; --paper:#F3EADF; --line:#E7DCCF; --ink:#1E1A1D; --muted:#5E555B; --soft:#8A8087; --rose:#C4566B; --blush:#F6DCDA; --gold:#D9A441; --note:#FFF5D6;
  --serif:"Fraunces", Georgia, serif; --sans:"DM Sans", system-ui, sans-serif; }
* { box-sizing:border-box; margin:0; padding:0; }
body { background:var(--cream); color:var(--ink); font-family:var(--sans); font-size:15px; line-height:1.5; -webkit-font-smoothing:antialiased; }
button, input, select, textarea { font:inherit; color:inherit; }
button { cursor:pointer; }
a { color:inherit; }
.logo { font-family:var(--serif); font-size:20px; font-weight:600; text-decoration:none; white-space:nowrap; }
.logo span { color:var(--rose); }
`;

export function loginPage(error = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Sign in · Boyer Designs</title>${FONTS}
<style>${BASE_CSS}
body { min-height:100vh; display:grid; place-items:center; padding:16px; }
form { width:100%; max-width:360px; background:#fff; border-radius:24px; padding:36px 28px; box-shadow:0 10px 40px rgba(30,26,29,.08); }
h1 { font-family:var(--serif); font-weight:400; font-size:32px; margin:18px 0 20px; }
label { display:block; font-weight:700; margin-bottom:6px; }
input { width:100%; border:1.5px solid var(--line); background:var(--cream); border-radius:12px; padding:12px 14px; font-size:16px; }
input:focus { outline:none; border-color:var(--rose); box-shadow:0 0 0 4px rgba(196,86,107,.15); }
button { width:100%; margin-top:16px; border:0; border-radius:99px; padding:13px; background:var(--ink); color:var(--cream); font-weight:500; font-size:16px; }
button:hover { background:var(--rose); }
.err { background:#FBE3E1; color:#7E1D30; border-radius:12px; padding:10px 14px; margin-bottom:14px; font-size:14px; }
</style></head><body>
<form method="post" action="/admin/login">
  <span class="logo">Boyer<span>.</span>Designs</span>
  <h1>Welcome back.</h1>
  ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ""}
  <label for="pw">Password</label>
  <input id="pw" type="password" name="password" autocomplete="current-password" required autofocus>
  <button type="submit">Open inbox</button>
</form></body></html>`;
}

export function adminPage() {
  const forms = Object.fromEntries(Object.entries(FORMS).map(([k, f]) => [k, { title: f.title, short: f.short }]));
  const boot = JSON.stringify({ forms, sendable: SENDABLE }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex"><title>Inbox · Boyer Designs</title>${FONTS}
<style>${BASE_CSS}${ADMIN_CSS}</style></head>
<body>
<div class="app" id="app">
  <header class="top">
    <button class="icon only-mobile" id="menuBtn" aria-label="Folders">☰</button>
    <a class="logo" href="/" target="_blank" rel="noopener">Boyer<span>.</span>Designs</a>
    <div class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Search clients" aria-label="Search clients"></div>
    <form method="post" action="/admin/logout"><button class="ghost" type="submit">Sign out</button></form>
  </header>

  <aside class="side" id="side">
    <button class="compose" id="composeBtn">+ New client</button>
    <nav class="folders" aria-label="Folders">
      <button data-folder="inbox" class="on"><span>📥</span>Inbox<b id="c-inbox"></b></button>
      <button data-folder="unread"><span>●</span>Unread<b id="c-unread"></b></button>
      <button data-folder="starred"><span>★</span>Starred<b id="c-starred"></b></button>
      <button data-folder="waiting"><span>⏳</span>Waiting on client<b id="c-waiting"></b></button>
      <button data-folder="archived"><span>🗄</span>Archived<b id="c-archived"></b></button>
    </nav>
    <h3>Stage</h3>
    <nav class="stages" id="stages" aria-label="Stage"></nav>
    <h3>Forms</h3>
    <div class="formlinks">
      <div class="pub"><span>Inquiry (public)</span><a href="/start" target="_blank" rel="noopener">Open</a><button id="copyPublic">Copy link</button></div>
      ${SENDABLE.map((k) => `<div><span>${esc(FORMS[k].title)}</span><a href="/admin/preview/${k}" target="_blank" rel="noopener">Preview</a></div>`).join("")}
    </div>
  </aside>
  <div class="scrim" id="scrim"></div>

  <section class="list" id="listPane" aria-label="Conversations">
    <div class="list-head"><h2 id="folderTitle">Inbox</h2><button class="icon" id="refreshBtn" aria-label="Refresh">↻</button></div>
    <ul id="threads"></ul>
  </section>

  <section class="read" id="readPane" aria-label="Conversation">
    <div class="empty-read"><p class="big">✉</p><p>Pick a conversation to read it.</p></div>
  </section>
</div>

<dialog id="dlg"><form method="dialog" id="dlgForm"></form></dialog>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>const BOOT = ${boot};</script>
<script>${ADMIN_JS}</script>
</body></html>`;
}

const ADMIN_CSS = `
html, body { height:100%; }
.app { height:100dvh; display:grid; grid-template-columns:240px minmax(300px, 380px) 1fr; grid-template-rows:60px 1fr; }
.top { grid-column:1 / -1; display:flex; align-items:center; gap:16px; padding:0 16px 0 20px; border-bottom:1px solid var(--line); background:var(--cream); }
.search { flex:1; max-width:560px; margin-left:clamp(8px, 6vw, 72px); display:flex; align-items:center; gap:8px; background:#fff; border:1px solid var(--line); border-radius:99px; padding:0 14px; }
.search span { color:var(--soft); font-size:18px; }
.search input { flex:1; border:0; background:none; padding:9px 0; outline:none; min-width:0; }
.search:focus-within { border-color:var(--rose); box-shadow:0 0 0 3px rgba(196,86,107,.15); }
.top form { margin-left:auto; }
.ghost { border:1px solid var(--line); background:#fff; border-radius:99px; padding:7px 14px; font-size:14px; }
.ghost:hover { border-color:var(--ink); }
.icon { border:0; background:none; width:36px; height:36px; border-radius:50%; font-size:18px; display:inline-grid; place-items:center; color:var(--muted); }
.icon:hover { background:var(--paper); color:var(--ink); }
.only-mobile { display:none; }
.scrim { display:none; }

.side { padding:16px 10px 24px; overflow-y:auto; border-right:1px solid var(--line); }
.compose { display:block; width:calc(100% - 8px); margin:0 4px 14px; border:0; background:var(--ink); color:var(--cream); border-radius:16px; padding:13px 16px; text-align:left; font-weight:500; }
.compose:hover { background:var(--rose); }
.folders button, .stages button { display:flex; align-items:center; gap:10px; width:100%; border:0; background:none; text-align:left; padding:7px 12px; border-radius:99px; font-size:14px; }
.folders button span { width:18px; text-align:center; color:var(--soft); font-size:13px; }
.folders button:hover, .stages button:hover { background:var(--paper); }
.folders button.on, .stages button.on { background:var(--blush); font-weight:700; }
.folders b { margin-left:auto; font-size:12px; color:var(--muted); }
.folders b:empty { display:none; }
.side h3 { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--soft); margin:20px 12px 6px; }
.stages button i { width:8px; height:8px; border-radius:50%; background:var(--c); }
.formlinks { padding:0 12px; font-size:13px; }
.formlinks div { display:flex; gap:8px; align-items:baseline; padding:5px 0; flex-wrap:wrap; }
.formlinks span { flex:1; min-width:100px; }
.formlinks a, .formlinks button { color:var(--rose); font-weight:700; text-decoration:none; background:none; border:0; font-size:12px; padding:0; }
.formlinks a:hover, .formlinks button:hover { text-decoration:underline; }

.list { border-right:1px solid var(--line); overflow-y:auto; background:#fff; }
.list-head { position:sticky; top:0; z-index:1; display:flex; justify-content:space-between; align-items:center; padding:14px 12px 10px 18px; background:#fff; border-bottom:1px solid var(--line); }
.list-head h2 { font-family:var(--serif); font-weight:400; font-size:24px; }
#threads { list-style:none; }
.th { display:grid; grid-template-columns:36px 1fr auto; gap:4px 12px; padding:12px 16px 12px 14px; border-bottom:1px solid #F1EAE1; cursor:pointer; position:relative; }
.th:hover { background:#FDFAF6; }
.th.on { background:var(--blush); }
.th.unread::before { content:""; position:absolute; left:4px; top:26px; width:6px; height:6px; border-radius:50%; background:var(--rose); }
.th .av { grid-row:span 3; }
.th .who { font-size:15px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.th.unread .who, .th.unread .subj { font-weight:700; }
.th .when { font-size:12px; color:var(--soft); white-space:nowrap; }
.th .subj { grid-column:2 / 4; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.th .snip { grid-column:2 / 4; font-size:13px; color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:flex; gap:6px; align-items:center; }
.th .snip span { overflow:hidden; text-overflow:ellipsis; }
.th .star { color:var(--gold); }
.av { width:36px; height:36px; border-radius:50%; display:grid; place-items:center; font-weight:700; font-size:14px; color:#fff; background:var(--c, var(--rose)); flex:none; }
.chip { display:inline-block; font-size:11px; font-weight:700; padding:2px 8px; border-radius:99px; background:color-mix(in srgb, var(--c) 16%, white); color:color-mix(in srgb, var(--c) 75%, black); white-space:nowrap; flex:none; }
.empty-list { padding:48px 24px; text-align:center; color:var(--muted); }

.read { overflow-y:auto; background:var(--cream); }
.empty-read { height:100%; display:grid; place-content:center; text-align:center; color:var(--soft); }
.empty-read .big { font-size:48px; }
.rhead { position:sticky; top:0; z-index:2; background:var(--cream); border-bottom:1px solid var(--line); padding:10px 24px; display:flex; align-items:center; gap:4px; flex-wrap:wrap; }
.rhead .sp { flex:1; }
.rhead select { border:1px solid var(--line); background:#fff; border-radius:99px; padding:6px 12px; font-size:13px; font-weight:700; }
.primary { border:0; background:var(--ink); color:var(--cream); border-radius:99px; padding:8px 16px; font-size:14px; font-weight:500; }
.primary:hover { background:var(--rose); }
.rbody { max-width:860px; margin:0 auto; padding:24px clamp(16px, 3vw, 32px) 48px; }
.client h1 { font-family:var(--serif); font-weight:400; font-size:clamp(28px, 3vw, 38px); line-height:1.15; }
.client .biz { color:var(--muted); margin-top:2px; }
.contact { display:flex; flex-wrap:wrap; gap:6px 18px; margin-top:10px; font-size:14px; }
.contact a { color:var(--rose); font-weight:700; text-decoration:none; }
.contact a:hover { text-decoration:underline; }
.contact .edit { border:0; background:none; color:var(--soft); font-size:13px; text-decoration:underline; }
.steps { display:flex; gap:8px; flex-wrap:wrap; margin:18px 0 26px; }
.step { display:flex; align-items:center; gap:8px; border:1px solid var(--line); background:#fff; border-radius:14px; padding:8px 12px; font-size:13px; }
.step b { font-weight:700; }
.step .st { font-size:12px; color:var(--soft); }
.step.done { border-color:#BFD8C4; background:#F1F8F2; }
.step.done .st { color:#2F6B3A; }
.step.wait .st { color:#8A6413; }
.step button { border:0; background:none; color:var(--rose); font-weight:700; font-size:12px; padding:0; }

.msg { background:#fff; border-radius:18px; margin-bottom:12px; box-shadow:0 1px 0 rgba(30,26,29,.05); overflow:hidden; }
.msg-h { display:flex; gap:12px; align-items:center; padding:14px 18px; cursor:pointer; width:100%; background:none; border:0; text-align:left; }
.msg-h .meta { flex:1; min-width:0; }
.msg-h .from, .msg-h .sub { display:block; }
.msg-h .from { font-weight:700; }
.msg-h .sub { font-size:13px; color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.msg-h time { font-size:12px; color:var(--soft); white-space:nowrap; }
.msg-b { padding:0 18px 20px 66px; }
.msg.closed .msg-b { display:none; }
.msg-b h4 { font-family:var(--serif); font-size:18px; font-weight:600; margin:16px 0 6px; }
.msg-b h4:first-child { margin-top:0; }
.qa { display:grid; grid-template-columns:minmax(140px, 38%) 1fr; gap:4px 20px; padding:7px 0; border-top:1px solid #F3ECE3; font-size:14px; }
.qa dt { color:var(--muted); }
.qa dd { white-space:pre-wrap; overflow-wrap:anywhere; }
.qa dd a { color:var(--rose); font-weight:700; }
.tags { display:flex; flex-wrap:wrap; gap:4px; }
.tags span { background:var(--paper); border-radius:99px; padding:1px 10px; font-size:13px; }
.empty-q { font-size:12px; color:var(--soft); margin-top:8px; }
.msg.note { background:var(--note); }
.msg.note .msg-b { white-space:pre-wrap; }
.event { display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:13px; color:var(--muted); padding:8px 6px 14px 18px; }
.event b { color:var(--ink); }
.event button { border:0; background:none; color:var(--rose); font-weight:700; font-size:12px; padding:0; }
.event .chip { --c:#8A6413; }
.event .chip.ok { --c:#2F6B3A; }
.reply { background:#fff; border-radius:18px; padding:14px; margin-top:20px; box-shadow:0 1px 0 rgba(30,26,29,.05); }
.reply textarea { width:100%; border:0; resize:vertical; min-height:70px; outline:none; background:none; }
.reply .row { display:flex; justify-content:space-between; align-items:center; gap:10px; }
.reply small { color:var(--soft); font-size:12px; }

dialog { margin:auto; border:0; border-radius:22px; padding:0; width:min(520px, calc(100vw - 32px)); box-shadow:0 30px 80px rgba(30,26,29,.25); color:var(--ink); }
dialog::backdrop { background:rgba(30,26,29,.35); }
#dlgForm { padding:24px; }
#dlgForm h2 { font-family:var(--serif); font-weight:400; font-size:26px; margin-bottom:14px; }
#dlgForm label { display:block; font-weight:700; font-size:13px; margin:12px 0 4px; }
#dlgForm input, #dlgForm textarea { width:100%; border:1.5px solid var(--line); background:var(--cream); border-radius:12px; padding:10px 12px; }
#dlgForm input:focus, #dlgForm textarea:focus { outline:none; border-color:var(--rose); }
#dlgForm textarea { min-height:110px; resize:vertical; }
.pick { display:grid; gap:8px; }
.pick button { text-align:left; border:1.5px solid var(--line); background:#fff; border-radius:14px; padding:12px 14px; }
.pick button:hover { border-color:var(--ink); }
.pick button small { display:block; color:var(--muted); font-size:13px; }
.dlg-actions { display:flex; gap:8px; justify-content:flex-end; flex-wrap:wrap; margin-top:18px; }
.dlg-actions .ghost, .dlg-actions .primary { text-decoration:none; }
.send-via a { text-decoration:none; }
.send-via { display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; }
.toast { position:fixed; left:50%; bottom:24px; transform:translate(-50%, 80px); background:var(--ink); color:var(--cream); padding:10px 18px; border-radius:99px; font-size:14px; transition:transform .2s; z-index:50; pointer-events:none; }
.toast.show { transform:translate(-50%, 0); }

@media (max-width: 1100px) { .app { grid-template-columns:210px minmax(280px, 340px) 1fr; } }
@media (max-width: 860px) {
  .app { grid-template-columns:1fr; grid-template-rows:56px 1fr; }
  .top { padding:0 8px; gap:8px; }
  .top .logo { display:none; }
  .search { margin-left:0; }
  .only-mobile { display:inline-grid; }
  .side { position:fixed; z-index:20; top:0; bottom:0; left:0; width:270px; background:var(--cream); transform:translateX(-100%); transition:transform .2s; }
  .app.menu .side { transform:none; }
  .app.menu .scrim { display:block; position:fixed; inset:0; z-index:15; background:rgba(30,26,29,.3); }
  .list, .read { grid-column:1; grid-row:2; border:0; }
  .read { display:none; }
  .app.reading .read { display:block; }
  .app.reading .list { display:none; }
  .msg-b { padding-left:18px; }
  .qa { grid-template-columns:1fr; gap:0; }
  .rhead { padding:8px 12px; }
}
@media (min-width: 861px) { .back { display:none; } }
`;

// Runs in the browser. Every piece of client-supplied text goes through esc() or textContent.
const ADMIN_JS = String.raw`
const STAGES = { new:["New lead","#C4566B"], call:["Call","#7A5BB5"], design:["Design","#2D7FA8"], build:["Building","#C07A1C"], live:["Live","#2F6B3A"], lost:["Not a fit","#8A8087"] };
const FOLDERS = { inbox:"Inbox", unread:"Unread", starred:"Starred", waiting:"Waiting on client", archived:"Archived" };
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
const state = { folder:"inbox", stage:"", q:"", openId:null, threads:[], detail:null };

async function api(path, opts = {}) {
  const res = await fetch("/api/admin/" + path, { ...opts, headers: { "content-type":"application/json" }, body: opts.body && JSON.stringify(opts.body) });
  if (res.status === 401) { location.reload(); throw new Error("signed out"); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { toast(data.error || "Something went wrong"); throw new Error(data.error); }
  return data;
}
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200); }
async function copy(text, label = "Copied") { try { await navigator.clipboard.writeText(text); toast(label); } catch { prompt("Copy this:", text); } }

const when = (s) => {
  const d = new Date(s.replace(" ", "T") + "Z"), now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour:"numeric", minute:"2-digit" });
  if (now - d < 6 * 864e5) return d.toLocaleDateString([], { weekday:"short" });
  return d.toLocaleDateString([], { month:"short", day:"numeric", ...(d.getFullYear() !== now.getFullYear() && { year:"numeric" }) });
};
const fullWhen = (s) => new Date(s.replace(" ", "T") + "Z").toLocaleString([], { dateStyle:"medium", timeStyle:"short" });
const initials = (n) => (n || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const COLORS = ["#C4566B","#7A5BB5","#2D7FA8","#C07A1C","#2F6B3A","#A8476F","#4E6E8E"];
const color = (n) => COLORS[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const avatar = (n) => '<span class="av" style="--c:' + color(n) + '">' + esc(initials(n)) + "</span>";
const stageChip = (k) => STAGES[k] ? '<span class="chip" style="--c:' + STAGES[k][1] + '">' + STAGES[k][0] + "</span>" : "";
const igHandle = (h) => String(h || "").trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/.*$/, "");

// ---- List ----
async function loadList() {
  const p = new URLSearchParams({ folder: state.folder });
  if (state.stage) p.set("stage", state.stage);
  if (state.q) p.set("q", state.q);
  const { threads, counts } = await api("threads?" + p);
  state.threads = threads;
  for (const k in FOLDERS) $("#c-" + k).textContent = (k === "inbox" ? counts.unread : counts[k]) || "";
  document.title = (counts.unread ? "(" + counts.unread + ") " : "") + "Inbox · Boyer Designs";
  renderList();
}
function renderList() {
  $("#folderTitle").textContent = (state.stage ? STAGES[state.stage][0] + " · " : "") + FOLDERS[state.folder];
  const ul = $("#threads");
  if (!state.threads.length) {
    ul.innerHTML = '<li class="empty-list">' + (state.q ? "No clients match that search." : state.folder === "inbox" ? "No messages yet. New inquiries from your site land here." : "Nothing here.") + "</li>";
    return;
  }
  ul.innerHTML = state.threads.map((t) =>
    '<li class="th' + (t.unread ? " unread" : "") + (t.id === state.openId ? " on" : "") + '" data-id="' + t.id + '" tabindex="0">' +
      avatar(t.name) +
      '<span class="who">' + esc(t.name) + (t.business ? ' <span style="color:var(--soft);font-weight:400">· ' + esc(t.business) + "</span>" : "") + "</span>" +
      '<span class="when">' + (t.starred ? '<span class="star">★</span> ' : "") + when(t.updated_at) + "</span>" +
      '<span class="subj">' + esc(t.last_subject || "") + "</span>" +
      '<span class="snip">' + stageChip(t.stage) + (t.waiting ? '<span class="chip" style="--c:#8A6413">Waiting</span>' : "") + "<span>" + esc(t.last_snippet || "") + "</span></span>" +
    "</li>").join("");
}

// ---- Reading pane ----
async function openThread(id) {
  state.openId = id;
  $("#app").classList.add("reading");
  const t = state.threads.find((x) => x.id === id); if (t) t.unread = 0;
  renderList();
  state.detail = await api("threads/" + id);
  renderThread();
  loadList();
}
function renderThread() {
  const { thread: t, messages, links } = state.detail;
  const pane = $("#readPane");
  const ig = igHandle(t.instagram);
  const contact = [
    t.email && '<a href="mailto:' + esc(t.email) + '">' + esc(t.email) + "</a>",
    t.phone && '<a href="tel:' + esc(t.phone.replace(/[^\d+]/g, "")) + '">' + esc(t.phone) + "</a>",
    ig && '<a href="https://instagram.com/' + encodeURIComponent(ig) + '" target="_blank" rel="noopener">@' + esc(ig) + "</a>",
  ].filter(Boolean).join("");

  // Per form: the latest completed link if there is one, otherwise the latest link sent.
  const latest = {};
  for (const l of links) if (l.submitted_at || !latest[l.form_key]?.submitted_at) latest[l.form_key] = l;
  const inquiry = messages.some((m) => m.form_key === "inquiry");
  const steps = (inquiry ? '<div class="step done"><b>Inquiry</b><span class="st">✓ Received</span></div>' : "") +
    BOOT.sendable.map((k) => {
      const l = latest[k], f = BOOT.forms[k];
      if (!l) return '<div class="step"><b>' + esc(f.short) + '</b><span class="st">Not sent</span><button data-send="' + k + '">Send</button></div>';
      if (l.submitted_at) return '<div class="step done"><b>' + esc(f.short) + '</b><span class="st">✓ ' + when(l.submitted_at) + "</span></div>";
      return '<div class="step wait"><b>' + esc(f.short) + '</b><span class="st">Waiting</span><button data-copy="' + esc(l.url) + '">Copy link</button></div>';
    }).join("");

  const linkByToken = Object.fromEntries(links.map((l) => [l.token, l]));
  const lastSub = messages.findLastIndex((m) => m.kind === "submission");
  const msgs = messages.map((m, i) => {
    if (m.kind === "form_sent") {
      const l = linkByToken[m.body.token];
      const status = !l ? '<span class="chip">Link removed</span>' : l.submitted_at ? '<span class="chip ok">Completed</span>' : '<span class="chip">Waiting</span>';
      return '<div class="event">📨 You sent <b>' + esc(BOOT.forms[m.form_key]?.title || m.form_key) + "</b> · " + when(m.created_at) + " " + status +
        (l && !l.submitted_at ? ' <button data-copy="' + esc(l.url) + '">Copy link</button> <button data-revoke="' + esc(l.token) + '">Remove link</button>' : "") + "</div>";
    }
    if (m.kind === "note") {
      return '<article class="msg note"><button class="msg-h" aria-expanded="true">' + avatar("You") +
        '<span class="meta"><span class="from">You</span><span class="sub">Private note</span></span><time title="' + fullWhen(m.created_at) + '">' + when(m.created_at) + "</time></button>" +
        '<div class="msg-b">' + esc(m.body.text) + "</div></article>";
    }
    const open = i === lastSub || i === messages.length - 1;
    return '<article class="msg' + (open ? "" : " closed") + '"><button class="msg-h" aria-expanded="' + open + '">' + avatar(t.name) +
      '<span class="meta"><span class="from">' + esc(t.name) + '</span><span class="sub">' + esc(m.subject) + "</span></span>" +
      '<time title="' + fullWhen(m.created_at) + '">' + when(m.created_at) + "</time></button>" +
      '<div class="msg-b">' + renderAnswers(m.body.answers) + "</div></article>";
  }).join("");

  const stageOpts = Object.entries(STAGES).map(([k, [label]]) => '<option value="' + k + '"' + (k === t.stage ? " selected" : "") + ">" + label + "</option>").join("");
  pane.innerHTML =
    '<div class="rhead">' +
      '<button class="icon back" data-act="back" aria-label="Back">←</button>' +
      '<button class="icon" data-act="archive" title="' + (t.archived ? "Move to inbox" : "Archive") + '" aria-label="' + (t.archived ? "Move to inbox" : "Archive") + '">' + (t.archived ? "📥" : "🗄") + "</button>" +
      '<button class="icon" data-act="star" title="Star" aria-label="Star" style="color:' + (t.starred ? "var(--gold)" : "") + '">' + (t.starred ? "★" : "☆") + "</button>" +
      '<button class="icon" data-act="unread" title="Mark unread" aria-label="Mark unread">●</button>' +
      '<button class="icon" data-act="delete" title="Delete" aria-label="Delete">🗑</button>' +
      '<span class="sp"></span>' +
      '<select data-act="stage" aria-label="Stage">' + stageOpts + "</select> " +
      '<button class="primary" data-act="send">Send a form</button>' +
    "</div>" +
    '<div class="rbody">' +
      '<div class="client"><h1>' + esc(t.name) + "</h1>" + (t.business ? '<p class="biz">' + esc(t.business) + "</p>" : "") +
        '<div class="contact">' + contact + '<button class="edit" data-act="edit">Edit details</button></div></div>' +
      '<div class="steps">' + steps + "</div>" +
      msgs +
      '<div class="reply"><textarea id="noteText" placeholder="Write a private note: call recap, ideas, to-dos…" aria-label="Private note"></textarea>' +
        '<div class="row"><small>Only you can see notes.</small><button class="primary" data-act="note">Save note</button></div></div>' +
    "</div>";
  pane.scrollTop = 0;
}
function renderAnswers(sections = []) {
  return sections.map((s) => {
    const filled = s.rows.filter((r) => (Array.isArray(r.a) ? r.a.length : r.a));
    const skipped = s.rows.length - filled.length;
    if (!filled.length) return "";
    return "<h4>" + esc(s.section) + "</h4><dl>" + filled.map((r) =>
      '<div class="qa"><dt>' + esc(r.q) + "</dt><dd>" + answer(r.a) + "</dd></div>").join("") + "</dl>" +
      (skipped ? '<p class="empty-q">' + skipped + " left blank</p>" : "");
  }).join("") || '<p class="empty-q">No answers.</p>';
}
function answer(a) {
  if (Array.isArray(a)) return '<span class="tags">' + a.map((x) => "<span>" + esc(x) + "</span>").join("") + "</span>";
  // Turn plain links into clickable ones (http/https only).
  return esc(a).replace(/https?:\/\/[^\s<]+/g, (u) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + "</a>");
}

// ---- Dialogs ----
const dlg = $("#dlg"), dlgForm = $("#dlgForm");
function sendDialog(preset) {
  const t = state.detail.thread;
  const pick = async (key) => {
    const r = await api("threads/" + t.id + "/links", { method:"POST", body:{ form:key } });
    const ig = igHandle(t.instagram), phone = (t.phone || "").replace(/[^\d+]/g, "");
    dlgForm.innerHTML = "<h2>" + esc(BOOT.forms[key].title) + "</h2>" +
      "<p>Here's " + esc(t.name.split(" ")[0]) + "'s private link. Send it however you usually talk to them.</p>" +
      '<label for="lk">Link</label><input id="lk" readonly value="' + esc(r.url) + '">' +
      '<label for="mg">Message</label><textarea id="mg">' + esc(r.message) + "</textarea>" +
      '<div class="send-via">' +
        '<button type="button" class="primary" id="cpMsg">Copy message</button>' +
        '<button type="button" class="ghost" id="cpLink">Copy link</button>' +
        (ig ? '<a class="ghost" target="_blank" rel="noopener" href="https://ig.me/m/' + encodeURIComponent(ig) + '">Open Instagram DM</a>' : "") +
        (phone ? '<a class="ghost" id="smsLink" href="#">Text</a>' : "") +
        (t.email ? '<a class="ghost" id="mailLink" href="#">Email</a>' : "") +
      "</div>" +
      '<div class="dlg-actions"><button class="ghost" value="close">Done</button></div>';
    $("#cpMsg").onclick = () => copy($("#mg").value, "Message copied");
    $("#cpLink").onclick = () => copy(r.url, "Link copied");
    if (phone) $("#smsLink").onclick = (e) => { e.preventDefault(); location.href = "sms:" + phone + "?&body=" + encodeURIComponent($("#mg").value); };
    if (t.email) $("#mailLink").onclick = (e) => { e.preventDefault(); location.href = "mailto:" + t.email + "?subject=" + encodeURIComponent(BOOT.forms[key].title) + "&body=" + encodeURIComponent($("#mg").value); };
    reloadThread();
  };
  if (preset) { dlgForm.innerHTML = "<h2>Creating link…</h2>"; dlg.showModal(); return pick(preset); }
  const done = new Set(state.detail.links.filter((l) => l.submitted_at).map((l) => l.form_key));
  dlgForm.innerHTML = "<h2>Send a form</h2><div class=\"pick\">" + BOOT.sendable.map((k) =>
    '<button type="button" data-k="' + k + '">' + esc(BOOT.forms[k].title) + (done.has(k) ? " ✓" : "") + "<small>" + ({
      design:"After your call: brand, style, pages and problems to solve.",
      content:"Photos, services and prices, bio, policies.",
      revision:"Once they've seen the site. They can reuse it for every change.",
      feedback:"After launch: rating and testimonial.",
    }[k] || "") + "</small></button>").join("") + '</div><div class="dlg-actions"><button class="ghost" value="close">Cancel</button></div>';
  dlgForm.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => pick(b.dataset.k)));
  dlg.showModal();
}
function clientDialog(existing) {
  const t = existing || {};
  const f = (name, label, type = "text") => '<label for="d_' + name + '">' + label + '</label><input id="d_' + name + '" name="' + name + '" type="' + type + '" value="' + esc(t[name] || "") + '">';
  dlgForm.innerHTML = "<h2>" + (existing ? "Edit details" : "New client") + "</h2>" +
    (existing ? "" : "<p>For someone who reached out by DM or text. You can then send them forms.</p>") +
    f("name", "Name *") + f("business", "Business") + f("instagram", "Instagram") + f("phone", "Phone", "tel") + f("email", "Email", "email") +
    '<div class="dlg-actions"><button class="ghost" value="close" formnovalidate>Cancel</button><button class="primary" type="button" id="saveClient">' + (existing ? "Save" : "Add client") + "</button></div>";
  $("#saveClient").onclick = async () => {
    const body = Object.fromEntries(["name","business","instagram","phone","email"].map((k) => [k, $("#d_" + k).value]));
    if (!body.name.trim()) return $("#d_name").focus();
    if (existing) { await api("threads/" + t.id, { method:"PATCH", body }); dlg.close(); reloadThread(); loadList(); }
    else { const r = await api("threads", { method:"POST", body }); dlg.close(); setFolder("inbox"); await loadList(); openThread(r.id); }
  };
  dlg.showModal(); $("#d_name").focus();
}
async function reloadThread() { if (state.openId) { state.detail = await api("threads/" + state.openId); renderThread(); } }

// ---- Events ----
$("#threads").addEventListener("click", (e) => { const li = e.target.closest(".th"); if (li) openThread(+li.dataset.id); });
$("#threads").addEventListener("keydown", (e) => { const li = e.target.closest(".th"); if (li && e.key === "Enter") openThread(+li.dataset.id); });
$("#readPane").addEventListener("click", async (e) => {
  const h = e.target.closest(".msg-h");
  if (h) { const m = h.parentElement; m.classList.toggle("closed"); h.setAttribute("aria-expanded", !m.classList.contains("closed")); return; }
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.copy) return copy(b.dataset.copy, "Link copied");
  if (b.dataset.send) return sendDialog(b.dataset.send);
  if (b.dataset.revoke) { if (confirm("Remove this link? The client won't be able to open it anymore.")) { await api("threads/" + state.openId + "/links/" + b.dataset.revoke, { method:"DELETE" }); reloadThread(); loadList(); } return; }
  const t = state.detail?.thread, act = b.dataset.act;
  if (act === "back") { $("#app").classList.remove("reading"); state.openId = null; renderList(); }
  if (act === "send") sendDialog();
  if (act === "edit") clientDialog(t);
  if (act === "star") { await api("threads/" + t.id, { method:"PATCH", body:{ starred: !t.starred } }); t.starred = t.starred ? 0 : 1; renderThread(); loadList(); }
  if (act === "archive") {
    await api("threads/" + t.id, { method:"PATCH", body:{ archived: !t.archived } });
    toast(t.archived ? "Moved to inbox" : "Archived"); closeThread();
  }
  if (act === "unread") { await api("threads/" + t.id, { method:"PATCH", body:{ unread: true } }); closeThread(); }
  if (act === "delete" && confirm("Delete " + t.name + " and all their answers? This can't be undone.")) {
    await api("threads/" + t.id, { method:"DELETE" }); toast("Deleted"); closeThread();
  }
  if (act === "note") {
    const text = $("#noteText").value.trim(); if (!text) return;
    await api("threads/" + t.id + "/notes", { method:"POST", body:{ text } }); reloadThread(); loadList();
  }
});
$("#readPane").addEventListener("change", async (e) => {
  if (e.target.dataset.act === "stage") { await api("threads/" + state.openId, { method:"PATCH", body:{ stage: e.target.value } }); state.detail.thread.stage = e.target.value; toast("Stage updated"); loadList(); }
});
function closeThread() {
  state.openId = null; state.detail = null; $("#app").classList.remove("reading");
  $("#readPane").innerHTML = '<div class="empty-read"><p class="big">✉</p><p>Pick a conversation to read it.</p></div>';
  loadList();
}
function setFolder(f) {
  state.folder = f;
  document.querySelectorAll(".folders button").forEach((b) => b.classList.toggle("on", b.dataset.folder === f));
}
document.querySelector(".folders").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  setFolder(b.dataset.folder); $("#app").classList.remove("menu"); loadList();
});
$("#stages").innerHTML = '<button data-stage="" class="on"><i style="--c:transparent;border:1px solid var(--soft)"></i>All stages</button>' +
  Object.entries(STAGES).map(([k, [l, c]]) => '<button data-stage="' + k + '"><i style="--c:' + c + '"></i>' + l + "</button>").join("");
$("#stages").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  state.stage = b.dataset.stage;
  document.querySelectorAll("#stages button").forEach((x) => x.classList.toggle("on", x === b));
  $("#app").classList.remove("menu"); loadList();
});
let searchT; $("#search").addEventListener("input", (e) => { clearTimeout(searchT); searchT = setTimeout(() => { state.q = e.target.value.trim(); loadList(); }, 250); });
$("#composeBtn").onclick = () => { $("#app").classList.remove("menu"); clientDialog(); };
$("#refreshBtn").onclick = () => loadList().then(() => toast("Up to date"));
$("#copyPublic").onclick = () => copy(location.origin + "/start", "Inquiry link copied");
$("#menuBtn").onclick = () => $("#app").classList.toggle("menu");
$("#scrim").onclick = () => $("#app").classList.remove("menu");
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
dlgForm.addEventListener("submit", (e) => { if (e.submitter?.value !== "close") { e.preventDefault(); $("#saveClient")?.click(); } });
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $("#search").focus(); }
});
setInterval(() => { if (!document.hidden) loadList(); }, 60000);
loadList();
`;
