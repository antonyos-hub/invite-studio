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
    invite.paperImage ? `--paper-image:url("${invite.paperImage}")` : "",
    invite.serif ? `--serif:${invite.serif}` : "",
    invite.script ? `--script:${invite.script}` : "",
    invite.label ? `--label:${invite.label}` : "",
  ].filter(Boolean).join(";");
  return rules ? `<style>:root{${rules}}</style>` : "";
}

function props(invite) {
  const accents = Array.isArray(invite.accents) ? invite.accents : [];
  return accents.slice(0, 2).map((item, index) => {
    const src = item.src || item;
    return `<img class="sign-prop sign-prop-${index}" src="${escapeHtml(src)}" alt="">`;
  }).join("");
}

export function renderWelcomeSign(invite) {
  const event = (invite.events && invite.events[0]) || {};
  const photo = invite.photoSrc
    ? `<figure class="sign-photo"><img src="${escapeHtml(invite.photoSrc)}" alt="${escapeHtml(invite.photoAlt || invite.name)}"></figure>`
    : "";
  const year = invite.classYear && !(invite.kicker || "").includes(String(invite.classYear))
    ? `<p class="sign-year">${escapeHtml(invite.classYear)}</p>`
    : "";
  const seal = invite.sealImage
    ? `<img class="sign-seal" src="${escapeHtml(invite.sealImage)}" alt="">`
    : "";
  const color = invite.colorKey && invite.colorKey !== invite.defaultColor
    ? `?color=${encodeURIComponent(invite.colorKey)}`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Welcome · ${escapeHtml(invite.title)}</title>
  <meta property="og:site_name" content="Sealed &amp; Sweet Invites">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?${invite.fonts}&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/welcome.css">
  ${tokenStyle(invite)}
</head>
<body class="theme-${escapeHtml(invite.slug)}">
  <main class="sign">
    ${props(invite)}
    <p class="sign-kicker">Welcome</p>
    <p class="sign-hosts">${escapeHtml(invite.hosts || "")}</p>
    <h1 class="sign-name">${escapeHtml(invite.name)}</h1>
    <p class="sign-event">${escapeHtml(invite.kicker || "")}</p>
    ${year}
    ${photo}
    <p class="sign-date">${escapeHtml(invite.dateLine || event.when || "")}</p>
    <p class="sign-time">${escapeHtml(invite.time || event.time || "")}</p>
    <p class="sign-venue">${escapeHtml(invite.venue || event.venue || "")}</p>
    <p class="sign-place">${escapeHtml(event.room || "")}</p>
    ${seal}
    <p class="sign-foot">${escapeHtml(invite.sign || "")}</p>
  </main>
  <p class="sign-back"><a href="/${escapeHtml(invite.slug)}${color}">Back to the invitation</a></p>
</body>
</html>`;
}
