// Server-rendered public pages: the forms clients fill in, in the same look as the main site.

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231E1A1D'/%3E%3Ctext x='32' y='45' font-family='Georgia,serif' font-size='38' text-anchor='middle' fill='%23FBF6EF'%3EB%3C/text%3E%3Ccircle cx='48' cy='42' r='4' fill='%23C4566B'/%3E%3C/svg%3E";

const FORM_CSS = `
.form-wrap { max-width: 760px; margin: 0 auto; padding: clamp(32px, 6vw, 72px) clamp(16px, 5vw, 32px) 96px; }
.form-wrap h1 { font-size: clamp(40px, 6vw, 68px); }
.form-wrap .lede { margin-bottom: 8px; }
.hello { margin-top: 18px; font-family: var(--serif); font-style: italic; font-size: 20px; color: var(--rose); }
form.client { margin-top: 32px; }
fieldset { border: 0; background: #fff; border-radius: 24px; padding: clamp(20px, 4vw, 36px); margin-bottom: 20px; box-shadow: 0 1px 0 rgba(30,26,29,.06); }
legend { float: left; width: 100%; font-family: var(--serif); font-size: 26px; font-weight: 600; margin-bottom: 14px; }
legend + * { clear: both; }
.field { margin-bottom: 22px; }
.field:last-child { margin-bottom: 0; }
.field > label, .field > .q { display: block; font-weight: 700; font-size: 16px; margin-bottom: 8px; line-height: 1.4; }
.req { color: var(--rose); }
.help { font-size: 14px; color: var(--muted); margin: -4px 0 8px; }
input[type=text], input[type=email], input[type=tel], input[type=url], select, textarea {
  width: 100%; font: inherit; font-size: 16px; color: var(--ink); background: var(--cream);
  border: 1.5px solid #E2D6C8; border-radius: 14px; padding: 13px 16px; transition: border-color .15s, box-shadow .15s;
}
textarea { resize: vertical; line-height: 1.5; }
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--rose); box-shadow: 0 0 0 4px rgba(196,86,107,.15); }
.opts { display: flex; flex-wrap: wrap; gap: 8px; }
.opt { position: relative; }
.opt input { position: absolute; opacity: 0; inset: 0; cursor: pointer; }
.opt span { display: inline-block; padding: 9px 16px; border: 1.5px solid #E2D6C8; border-radius: 99px; font-size: 15px; background: var(--cream); transition: .15s; }
.opt input:checked + span { background: var(--ink); border-color: var(--ink); color: var(--cream); }
.opt input:focus-visible + span { box-shadow: 0 0 0 4px rgba(196,86,107,.3); }
.err { color: #A3243B; font-size: 14px; font-weight: 700; margin-top: 6px; }
.field.bad input, .field.bad select, .field.bad textarea { border-color: #A3243B; }
.banner { background: #FBE3E1; color: #7E1D30; border-radius: 16px; padding: 14px 18px; margin-top: 24px; font-weight: 500; }
.note { background: var(--paper); border-radius: 16px; padding: 14px 18px; margin-top: 24px; font-size: 16px; }
.submit-row { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; margin-top: 28px; }
.submit-row button { border: 0; cursor: pointer; font: inherit; font-size: 17px; }
.submit-row small { color: var(--muted); font-size: 14px; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.done { text-align: center; padding-top: clamp(48px, 10vw, 120px); }
.done .check { width: 72px; height: 72px; border-radius: 50%; background: var(--ink); color: var(--cream); display: grid; place-items: center; margin: 0 auto 24px; font-size: 32px; }
.done p { max-width: 480px; margin: 18px auto 28px; color: var(--muted); }
`;

export function layout({ title, body, noindex = true }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)} · Boyer Designs</title>
  ${noindex ? '<meta name="robots" content="noindex">' : ""}
  <meta name="theme-color" content="#FBF6EF">
  <link rel="icon" href="${FAVICON}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,600&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <style>${FORM_CSS}</style>
</head>
<body>
  <header class="nav"><a href="/" class="logo">Boyer<span>.</span>Designs</a></header>
  <main>${body}</main>
  <footer class="footer"><span>© ${new Date().getFullYear()} Boyer Designs</span><span>Made with care for stylists.</span></footer>
</body>
</html>`;
}

function renderField(f, value, error) {
  const id = `f_${f.name}`;
  const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
  const help = f.help ? `<p class="help" id="${id}_h">${esc(f.help)}</p>` : "";
  const describedBy = [f.help && `${id}_h`, error && `${id}_e`].filter(Boolean).join(" ");
  const aria = `${describedBy ? ` aria-describedby="${describedBy}"` : ""}${error ? ' aria-invalid="true"' : ""}`;
  const reqAttr = f.required ? " required" : "";
  const err = error ? `<p class="err" id="${id}_e">${esc(error)}</p>` : "";
  let control;

  if (f.type === "radio" || f.type === "checks") {
    const type = f.type === "radio" ? "radio" : "checkbox";
    const chosen = Array.isArray(value) ? value : [value];
    const opts = f.options
      .map(
        (o, i) =>
          `<label class="opt"><input type="${type}" name="${f.name}" value="${esc(o)}"${chosen.includes(o) ? " checked" : ""}${type === "radio" && i === 0 ? reqAttr : ""}><span>${esc(o)}</span></label>`,
      )
      .join("");
    return `<div class="field${error ? " bad" : ""}" role="group" aria-labelledby="${id}"${aria}><span class="q" id="${id}">${esc(f.label)}${req}</span>${help}<div class="opts">${opts}</div>${err}</div>`;
  }
  if (f.type === "select") {
    const opts = f.options.map((o) => `<option${o === value ? " selected" : ""}>${esc(o)}</option>`).join("");
    control = `<select id="${id}" name="${f.name}"${reqAttr}${aria}><option value="">Choose one</option>${opts}</select>`;
  } else if (f.type === "textarea") {
    control = `<textarea id="${id}" name="${f.name}" rows="${f.rows || 3}" maxlength="5000"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""}${reqAttr}${aria}>${esc(value)}</textarea>`;
  } else {
    const auto = f.autocomplete ? ` autocomplete="${f.autocomplete}"` : "";
    control = `<input id="${id}" type="${f.type}" name="${f.name}" value="${esc(value)}" maxlength="500"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""}${auto}${reqAttr}${aria}>`;
  }
  return `<div class="field${error ? " bad" : ""}"><label for="${id}">${esc(f.label)}${req}</label>${help}${control}${err}</div>`;
}

export function formPage(form, { action, values = {}, errors = {}, client, note, preview = false }) {
  const hasErrors = Object.keys(errors).length > 0;
  const first = client?.name?.split(" ")[0];
  const sections = form.sections
    .map(
      (s) =>
        `<fieldset><legend>${esc(s.title)}</legend>${s.fields.map((f) => renderField(f, values[f.name] ?? (f.type === "checks" ? [] : ""), errors[f.name])).join("")}</fieldset>`,
    )
    .join("");
  const body = `<div class="form-wrap">
    <p class="eyebrow">${esc(form.eyebrow)}</p>
    <h1>${esc(form.title)}</h1>
    ${first ? `<p class="hello">Hi ${esc(first)}!</p>` : ""}
    <p class="lede">${esc(form.intro)}</p>
    ${preview ? '<p class="note">Preview only. Submitting is turned off.</p>' : ""}
    ${note ? `<p class="note">${esc(note)}</p>` : ""}
    ${hasErrors ? '<p class="banner" role="alert">A few answers need another look. They\'re marked below.</p>' : ""}
    <form class="client" method="post" action="${esc(action)}" novalidate>
      <div class="hp" aria-hidden="true"><label>Leave this empty <input type="text" name="company_site" tabindex="-1" autocomplete="off"></label></div>
      ${sections}
      <div class="submit-row">
        <button class="btn" type="submit"${preview ? " disabled" : ""}>Send it over</button>
        <small><span class="req">*</span> required</small>
      </div>
    </form>
  </div>
  <script>
    // Keep a draft in this browser so a refresh or closed tab doesn't lose long answers.
    (() => {
      const f = document.querySelector('form.client'); if (!f) return;
      const key = 'bd-draft:' + location.pathname;
      const hasServerValues = ${hasErrors ? "true" : "false"};
      try {
        const saved = !hasServerValues && JSON.parse(localStorage.getItem(key) || 'null');
        if (saved) for (const [n, v] of Object.entries(saved)) {
          const els = f.elements[n]; if (!els) continue;
          if (els instanceof RadioNodeList) {
            for (const el of els) if (el.type === 'radio' || el.type === 'checkbox') el.checked = [].concat(v).includes(el.value);
          } else els.value = v;
        }
      } catch {}
      f.addEventListener('input', () => {
        const d = {}; for (const el of f.elements) {
          if (!el.name || el.name === 'company_site') continue;
          if (el.type === 'checkbox') { d[el.name] ||= []; if (el.checked) d[el.name].push(el.value); }
          else if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; }
          else d[el.name] = el.value;
        }
        try { localStorage.setItem(key, JSON.stringify(d)); } catch {}
      });
      f.addEventListener('submit', () => { f.querySelector('button[type=submit]').textContent = 'Sending…'; });
      if (${hasErrors ? "true" : "false"}) document.querySelector('.field.bad input, .field.bad select, .field.bad textarea')?.focus();
    })();
  </script>`;
  return layout({ title: form.title, body });
}

export function thanksPage(form) {
  const body = `<div class="form-wrap done">
    <div class="check" aria-hidden="true">✓</div>
    <h1>Thank <em>you</em>.</h1>
    <p>${esc(form.thanks)}</p>
    <a class="btn" href="/">Back to Boyer Designs</a>
  </div>
  <script>try { Object.keys(localStorage).filter(k => k.startsWith('bd-draft:')).forEach(k => localStorage.removeItem(k)); } catch {}</script>`;
  return layout({ title: "Thank you", body });
}

export function messagePage(title, text) {
  return layout({
    title,
    body: `<div class="form-wrap done"><h1>${esc(title)}</h1><p>${esc(text)}</p><a class="btn" href="/">Back to Boyer Designs</a></div>`,
  });
}
