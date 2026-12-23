import { escapeHtml } from "./invites.js";

function eventBlocks(inv) {
  return inv.events.map((ev) => `
        <div class="block">
          <div class="block-title">${escapeHtml(ev.title)}</div>
          <dl>
            <div class="info-row"><dt>When</dt><dd>${escapeHtml(ev.when)}<small>${escapeHtml(ev.time)}</small></dd></div>
            <div class="info-row"><dt>Where</dt><dd>${escapeHtml(ev.venue)}<small>${escapeHtml(ev.room)}</small></dd></div>
            <div class="info-row"><dt>Address</dt><dd>${escapeHtml(ev.addr)}</dd></div>
          </dl>
          <div class="btn-row">
            <a class="btn" data-maps="${escapeHtml(ev.maps)}" data-maps-kind="google" target="_blank" rel="noopener">Google Maps</a>
            <a class="btn ghost" data-maps="${escapeHtml(ev.maps)}" data-maps-kind="apple" target="_blank" rel="noopener">Apple Maps</a>
          </div>
        </div>`).join("");
}

export function renderInvite(inv) {
  const cfg = {
    slug: inv.slug,
    startISO: inv.startISO,
    endISO: inv.endISO,
    calendarTitle: inv.calendarTitle,
    calendarDetails: inv.calendarDetails,
    location: inv.location,
    musicScale: inv.musicScale,
    musicWave: inv.musicWave,
    musicTempo: inv.musicTempo,
    musicPattern: [0, 2, 4, 2, 5, 4, 2, 1],
  };
  const colors = inv.colors || {};
  const colorStyle = [
    colors.ink ? `--ink:${colors.ink}` : "",
    colors.inkSoft ? `--ink-soft:${colors.inkSoft}` : "",
    colors.accent ? `--accent:${colors.accent}` : "",
    colors.line ? `--line:${colors.line}` : "",
    colors.card ? `--card:${colors.card}` : "",
    colors.page ? `--page:${colors.page}` : "",
    colors.btn ? `--btn:${colors.btn}` : "",
    colors.btnText ? `--btn-text:${colors.btnText}` : "",
    colors.liner ? `--liner:${colors.liner}` : "",
    inv.paperImage ? `--paper-image:url("${inv.paperImage}")` : "",
    inv.surfaceImage ? `--cover-surface:url("${inv.surfaceImage}")` : "",
    inv.serif ? `--serif:${inv.serif}` : "",
    inv.script ? `--script:${inv.script}` : "",
    inv.label ? `--label:${inv.label}` : "",
    colors.page ? `--page-bg:${colors.page}` : "",
    colors.card ? `--tab-bg:${colors.card}` : "",
    colors.page ? `--choice-on:${colors.card || colors.page}` : "",
  ].filter(Boolean).join(";");
  const ways = inv.colorways || {};
  const switcher = Object.keys(ways).length
    ? `<nav class="colorways" aria-label="Colorways">${Object.entries(ways).map(([key, way]) => {
        const href = key === inv.defaultColor ? `/${inv.slug}` : `/${inv.slug}?color=${key}`;
        const on = key === inv.colorKey ? " on" : "";
        return `<a class="${on.trim()}" href="${href}">${escapeHtml(way.label || key)}</a>`;
      }).join("")}</nav>`
    : "";
  const envelope = escapeHtml(inv.envelope || "point");
  const layout = escapeHtml(inv.layout || "center");
  const sealSrc = inv.sealImage || `/stationery/${inv.theme}-seal.webp`;
  const stamp = inv.stampImage
    ? `<img class="stamp" src="${escapeHtml(inv.stampImage)}" alt="">`
    : `<div class="stamp" aria-hidden="true"><span>${escapeHtml(inv.stamp || "Post")}</span></div>`;
  const art = inv.artSrc
    ? `<img src="${escapeHtml(inv.artSrc)}" alt="">`
    : "";
  const accents = Array.isArray(inv.accents) && inv.accents.length
    ? inv.accents.map((item, index) => `<img class="accent accent-${index}" src="${escapeHtml(item.src || item)}" alt="">`).join("")
    : (inv.sprig ? `<img class="sprig" src="${escapeHtml(inv.sprig)}" alt="">` : "");
  const coverMark = inv.coverMarkImage
    ? `<img class="cover-mark cover-mark-image" src="${escapeHtml(inv.coverMarkImage)}" alt="${escapeHtml(inv.coverMark || "")}">`
    : inv.coverMark
      ? `<p class="cover-mark">${escapeHtml(inv.coverMark)}</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(inv.title)} · Sealed &amp; Sweet</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta name="description" content="${escapeHtml(inv.ogDesc)}">
  <meta property="og:title" content="${escapeHtml(inv.ogTitle)}">
  <meta property="og:description" content="${escapeHtml(inv.ogDesc)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="/og/${escapeHtml(inv.slug)}.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(inv.ogTitle)}">
  <meta name="twitter:image" content="/og/${escapeHtml(inv.slug)}.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?${inv.fonts}&family=Homemade+Apple&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/invite.css">
  <link rel="stylesheet" href="/css/theme.css">
  ${inv.themeCss && inv.themeCss !== "/css/theme.css" ? `<link rel="stylesheet" href="${escapeHtml(inv.themeCss)}">` : ""}
  <style>:root{${colorStyle}}</style>
</head>
<body class="locked layout-${layout} envelope-${envelope} theme-${escapeHtml(inv.slug)} color-${escapeHtml(inv.colorKey || "")}">
  <button class="music-btn" id="musicBtn" type="button" aria-label="Mute music" aria-pressed="false"></button>
  <div class="phone">
    <section id="cover" aria-label="Invitation envelope">
      <div class="envelope-wrap" id="envelope" role="button" tabindex="0" aria-label="Open the invitation">
        <img class="env-shadow" src="/stationery/shadow.webp" alt="">
        <div class="envelope ${envelope}">
          <div class="env-back"></div>
          <div class="env-liner"></div>
          <div class="letter">${escapeHtml(inv.letter)}<small>${escapeHtml(inv.kicker)}</small></div>
          <div class="env-front"></div>
          <div class="flap">
            <div class="flap-curl c0">
              <div class="flap-curl c1">
                <div class="flap-curl c2">
                  <div class="flap-curl c3">
                    <div class="flap-curl c4">
                      <div class="flap-curl c5">
                        <span class="flap-liner"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <span class="flap-cast" aria-hidden="true"></span>
          </div>
          <p class="addressee">${escapeHtml(inv.addressee || inv.letter)}</p>
          ${coverMark}
          ${stamp}
          ${accents}
          <div class="seal">
            <img src="${escapeHtml(sealSrc)}" alt="">
            <span class="seal-crack" aria-hidden="true"></span>
          </div>
          <span class="env-belly" aria-hidden="true"></span>
          <span class="env-ribbon" aria-hidden="true"></span>
        </div>
      </div>
      <p class="open-hint">Open</p>
      ${switcher}
    </section>

    <div class="content">
      <p class="demo-banner">${inv.demo ? "Demo invitation · sample details" : "Sealed &amp; Sweet invitation"}</p>
      <section id="invite">
        <div class="card">
          <p class="formal">${escapeHtml(inv.formal)}<span class="parents">${escapeHtml(inv.hosts)}</span></p>
          <h2 class="script invite-name">${(inv.nameLines || [inv.name]).map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</h2>
          <p class="event-kicker">${escapeHtml(inv.kicker)}</p>
          ${inv.classYear ? `<p class="class-year">${escapeHtml(inv.classYear)}</p>` : ""}
          <p class="date-line">${escapeHtml(inv.dateLine)}</p>
          ${inv.photoSrc ? `<figure class="grad-photo"><img src="${escapeHtml(inv.photoSrc)}" alt="${escapeHtml(inv.photoAlt || inv.name)}"></figure>` : ""}
          <div class="art-frame" ${art ? "" : `data-art="${escapeHtml(inv.art || "")}"`} role="img" aria-label="Illustrated invitation art">${art}</div>
          <p class="formal">${escapeHtml(inv.inviteFoot || "The particulars are just below.")}</p>
        </div>
      </section>

      <section id="details">
        <div class="card">
          <div class="script heading-script">Celebration</div>
          <div class="heading-serif">DETAILS</div>
          <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
          <div class="divider"><i></i><span class="caps">Soon</span><i></i></div>
          <div class="countdown" id="countdown" aria-live="polite">
            <div class="cd-cell"><span class="cd-num" id="cdDays">00</span><span class="cd-lbl">Days</span></div>
            <div class="cd-cell"><span class="cd-num" id="cdHours">00</span><span class="cd-lbl">Hours</span></div>
            <div class="cd-cell"><span class="cd-num" id="cdMins">00</span><span class="cd-lbl">Mins</span></div>
            <div class="cd-cell"><span class="cd-num" id="cdSecs">00</span><span class="cd-lbl">Secs</span></div>
          </div>
          <div class="btn-row">
            <button class="btn" type="button" id="calApple">Apple Calendar</button>
            <a class="btn ghost" id="calGoogle" target="_blank" rel="noopener">Google Calendar</a>
          </div>
          ${eventBlocks(inv)}
        </div>
      </section>

      <section id="blessing">
        <div class="card">
          <p class="verse">“${escapeHtml(inv.verse)}”</p>
          <p class="cite">${escapeHtml(inv.cite)}</p>
        </div>
      </section>

      <section id="rsvp">
        <div class="rsvp-head">
          <div class="heading-serif">RSVP</div>
          <p class="by">The favor of a reply is requested by ${escapeHtml(inv.rsvpBy)}</p>
        </div>
        <form class="rsvp" id="rsvpForm" novalidate>
          <div class="field" id="f-name">
            <label for="guestName">Full name</label>
            <input type="text" id="guestName" name="name" autocomplete="name" maxlength="80" placeholder="Your full name">
            <div class="err">Please share your name.</div>
          </div>
          <div class="field" id="f-attend">
            <span class="lbl">Will you attend?</span>
            <div class="choices">
              <label class="choice"><input type="radio" name="attend" value="yes"><span>Joyfully accepts</span></label>
              <label class="choice"><input type="radio" name="attend" value="no"><span>Regretfully declines</span></label>
            </div>
            <div class="err">Please choose one of the options.</div>
          </div>
          <div class="field" id="f-count">
            <label for="guestCount">Guest count</label>
            <select id="guestCount" name="guestCount">
              <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option>
            </select>
            <div class="err">Please choose a guest count.</div>
          </div>
          <div class="field">
            <label for="note">Message</label>
            <textarea id="note" name="note" maxlength="500" placeholder="A kind word for the hosts"></textarea>
          </div>
          <button type="submit" class="btn">Send RSVP</button>
          <p class="proto">${inv.demo ? "Demo replies are saved for the day, then cleared." : "Your reply is sent to the hosts."}</p>
          <p class="err form-err" id="formErr"></p>
        </form>
        <div class="thanks" id="thanks" role="status" aria-live="polite">
          <div class="script">Thank you</div>
          <p id="thanksText"></p>
        </div>
      </section>

      <section id="thank">
        <div class="thank-script script">Thank you</div>
        <p class="thank-sub">${escapeHtml(inv.thanks)}</p>
        <p class="sign">${escapeHtml(inv.sign)}</p>
        ${inv.welcomeSign ? `<a class="back-shop" href="/${escapeHtml(inv.slug)}/welcome${inv.colorKey && inv.colorKey !== inv.defaultColor ? `?color=${escapeHtml(inv.colorKey)}` : ""}">Welcome sign</a>` : ""}
        <a class="back-shop" href="/">Back to Sealed &amp; Sweet</a>
      </section>
    </div>
  </div>
  <nav class="tabs" aria-label="Sections">
    <a href="#invite" data-tab="invite">Invite</a>
    <a href="#details" data-tab="details">Details</a>
    <a href="#blessing" data-tab="blessing">Note</a>
    <a href="#rsvp" data-tab="rsvp">RSVP</a>
  </nav>
  <script>window.INVITE = ${JSON.stringify(cfg)};</script>
  <script src="/js/art.js"></script>
  <script src="/js/invite.js"></script>
</body>
</html>`;
}
