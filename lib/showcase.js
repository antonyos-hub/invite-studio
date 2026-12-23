import { escapeHtml } from "./invites.js";

export function renderShowcase(invites) {
  const groups = [];
  for (const invite of invites) {
    const key = invite.group || invite.slug;
    let group = groups.find((item) => item.key === key);
    if (!group) {
      group = { key, label: invite.groupLabel || invite.kicker || invite.slug, items: [] };
      groups.push(group);
    }
    group.items.push(invite);
  }

  const sections = groups.map((group) => `
    <section class="group">
      <h2>${escapeHtml(group.label)}</h2>
      <div class="gallery">
        ${group.items.map((invite) => {
          const way = invite.colorways?.[invite.defaultColor] || {};
          const dark = way.page && /^#0|^#1|^#2/.test(way.page);
          return `<a class="piece${dark ? " dark" : ""}" href="/${escapeHtml(invite.slug)}" style="--piece:${escapeHtml(way.page || "#F7F2EA")};--piece-ink:${escapeHtml(way.ink || "#2C261F")}">
            <img class="thumb" src="/thumbs/${escapeHtml(invite.slug)}.jpg" alt="">
            <span class="kicker">${escapeHtml(invite.kicker || group.label)}</span>
            <strong>${escapeHtml(invite.galleryName || invite.name)}</strong>
            <em>${escapeHtml(invite.galleryNote || invite.dateLine)}</em>
          </a>`;
        }).join("")}
      </div>
    </section>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sealed &amp; Sweet Invites</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta name="description" content="Interactive invitation websites from Sealed &amp; Sweet Invites.">
  <meta property="og:title" content="Sealed &amp; Sweet Invites">
  <meta property="og:description" content="Invitation demos that open from a sealed envelope.">
  <meta property="og:type" content="website">
  <meta property="og:image" content="/og.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Sealed &amp; Sweet Invites">
  <meta name="twitter:image" content="/og.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=Italiana&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/showcase.css">
</head>
<body>
  <header class="hero wrap">
    <p class="eyebrow">Sealed &amp; Sweet Invites</p>
    <h1>Invitations that open like paper</h1>
    <p>Sample invitations for the celebrations families love to host. Each one opens from a sealed envelope, and each design has its own colorways.</p>
    <p class="price-line">From $24 · Done for you (wedding &amp; quinceañera $34)</p>
  </header>
  <main class="wrap">${sections}</main>
  <footer class="foot wrap">Sample names and Phoenix-area venues. Demo replies are kept for the rest of the day, then deleted.</footer>
</body>
</html>`;
}
