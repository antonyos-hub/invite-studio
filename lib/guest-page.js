import { escapeHtml } from "./invites.js";

function tokenStyle(invite) {
  const colors = invite.colors || {};
  const rules = [
    colors.ink ? `--ink:${colors.ink}` : "",
    colors.inkSoft ? `--ink-soft:${colors.inkSoft}` : "",
    colors.accent ? `--accent:${colors.accent}` : "",
    colors.line ? `--line:${colors.line}` : "",
    colors.card ? `--card:${colors.card}` : "",
    colors.page ? `--page:${colors.page}` : "",
    colors.btn ? `--btn:${colors.btn}` : "",
    colors.btnText ? `--btn-text:${colors.btnText}` : "",
    invite.serif ? `--serif:${invite.serif}` : "",
    invite.script ? `--script:${invite.script}` : "",
    invite.label ? `--label:${invite.label}` : "",
  ].filter(Boolean).join(";");
  return rules ? `<style>:root{${rules}}</style>` : "";
}

function stamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC");
}

export function renderGuestGate(invite, error) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Guest list · ${escapeHtml(invite.title)}</title>
  <link rel="stylesheet" href="/css/invite.css">
  <link rel="stylesheet" href="/css/theme.css">
  ${invite.themeCss && invite.themeCss !== "/css/theme.css" ? `<link rel="stylesheet" href="${escapeHtml(invite.themeCss)}">` : ""}
  ${tokenStyle(invite)}
  <style>
    body{display:flex;align-items:center;justify-content:center;padding:24px}
    .gate{width:min(420px,100%);background:var(--card);padding:28px 22px;border-radius:18px;box-shadow:var(--card-shadow)}
    h1{font-family:var(--script);font-size:42px;text-align:center}
    p{text-align:center;margin:8px 0 18px;color:var(--ink-soft)}
    label{display:block;font-size:12px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:8px}
    input{width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;font-size:18px}
    button{width:100%;margin-top:14px}
    .bad{color:#8a3b32;text-align:center;margin-top:10px}
  </style>
</head>
<body>
  <form class="gate" method="post" action="/${escapeHtml(invite.slug)}/guests">
    <h1>Guest list</h1>
    <p>${escapeHtml(invite.title)}</p>
    <label for="password">Host password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required>
    <button class="btn" type="submit">Open guest list</button>
    ${error ? `<p class="bad">${escapeHtml(error)}</p>` : ""}
  </form>
</body>
</html>`;
}

export function renderGuestList(data, csvHref) {
  const rows = data.rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.guest_name)}</td>
      <td>${row.attending ? "Yes" : "No"}</td>
      <td>${escapeHtml(row.guest_count)}</td>
      <td>${escapeHtml(row.meal || "—")}</td>
      <td>${escapeHtml(row.message || row.notes || "—")}</td>
      <td>${escapeHtml(stamp(row.updated_at || row.created_at))}</td>
    </tr>`).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Guest list · ${escapeHtml(data.invite.title)}</title>
  <link rel="stylesheet" href="/css/invite.css">
  <link rel="stylesheet" href="/css/theme.css">
  ${data.invite.themeCss && data.invite.themeCss !== "/css/theme.css" ? `<link rel="stylesheet" href="${escapeHtml(data.invite.themeCss)}">` : ""}
  ${tokenStyle(data.invite)}
  <style>
    body{padding:24px 16px 48px}
    main{max-width:960px;margin:0 auto}
    h1{font-family:var(--script);font-size:48px;text-align:center}
    .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0}
    .stat{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 8px;text-align:center}
    .stat b{display:block;font-size:28px}
    .actions{text-align:center;margin:0 0 16px}
    .table-wrap{overflow-x:auto}
    table{width:100%;border-collapse:collapse;background:var(--card);font-size:15px}
    th,td{border-bottom:1px solid var(--line);padding:10px 8px;text-align:left;vertical-align:top;word-break:break-word}
    .note{text-align:center;color:var(--ink-soft);margin-top:14px}
  </style>
</head>
<body>
  <main>
    <h1>Guest list</h1>
    <p class="note">${escapeHtml(data.invite.title)}</p>
    <div class="stats">
      <div class="stat"><b>${data.attending}</b>Attending</div>
      <div class="stat"><b>${data.declined}</b>Declined</div>
      <div class="stat"><b>${data.headcount}</b>Headcount</div>
    </div>
    <p class="actions"><a class="btn" href="${escapeHtml(csvHref)}">Download CSV</a></p>
    <div class="table-wrap">
    <table>
      <thead><tr><th>Name</th><th>Attending</th><th>Guests</th><th>Meal</th><th>Notes</th><th>Updated</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="6">No replies yet.</td></tr>`}</tbody>
    </table>
    </div>
    ${data.invite.demo ? `<p class="note">Demo replies are not stored.</p>` : ""}
  </main>
</body>
</html>`;
}
