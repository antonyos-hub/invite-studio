import { escapeHtml } from "./invites.js";

export const FLAGSHIP_SLUGS = [
  "baptism",
  "wedding",
  "graduation",
  "graduation-architecture",
  "quinceanera",
  "baby-shower",
  "first-birthday",
  "bridal-shower",
];

const JOURNEYS = {
  wedding: {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "details", label: "Details" },
      { id: "story", label: "Story" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  baptism: {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "details", label: "Details" },
      { id: "blessing", label: "Blessing" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
    "first-birthday": {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "year", label: "Year" },
      { id: "details", label: "Details" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  quinceanera: {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "details", label: "Details" },
      { id: "court", label: "Court" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  graduation: {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "details", label: "Details" },
      { id: "reflection", label: "Reflection" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  "graduation-architecture": {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "A-00" },
      { id: "details", label: "A-01" },
      { id: "reflection", label: "A-02" },
      { id: "rsvp", label: "A-03" },
    ],
  },
  "baby-shower": {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "details", label: "Details" },
      { id: "registry", label: "Registry" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  "bridal-shower": {
    nav: "scroll",
    hint: "Scroll for details",
    pages: [
      { id: "invite", label: "Invite" },
      { id: "details", label: "Details" },
      { id: "registry", label: "Registry" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
};

export function journeyFor(slugOrInvite) {
  const key = typeof slugOrInvite === "string"
    ? slugOrInvite
    : String(slugOrInvite?.journey || slugOrInvite?.slug || "");
  return JOURNEYS[key] || null;
}

function designOf(inv) {
  return inv.journey || inv.slug;
}

function names(inv) {
  return (inv.nameLines || [inv.name]).map((line) => `<span>${escapeHtml(line)}</span>`).join("");
}

function page(id, inner, extra = "") {
  return `<section class="page" id="${id}" data-page="${id}" ${extra}>${inner}</section>`;
}

function card(inner, mark = "") {
  return `<div class="card">${mark}${inner}</div>`;
}

function paintedMark(src, className = "card-mark painted-mark") {
  return `<img class="${className}" src="${src}" alt="" loading="lazy" decoding="async">`;
}

function mainEvent(inv) {
  return (inv.events || [])[0] || {};
}

function replyByDate(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function whenWhere(time, venue) {
  return {
    html: `<span class="when-where"><span>${escapeHtml(time || "")}</span><span>${detailValue(venue || "")}</span></span>`,
  };
}

function glance(inv) {
  const ev = mainEvent(inv);
  return `
    <div class="glance" aria-label="Event essentials">
      <p class="glance-date">${escapeHtml(inv.dateLine)}</p>
      <p class="glance-time">${escapeHtml(ev.time || "")}</p>
      <p class="glance-venue">${escapeHtml(ev.venue || inv.location || "").replaceAll("The Phoenician", "The&nbsp;Phoenician").replaceAll("The Farm at South Mountain", "The Farm at South&nbsp;Mountain").replaceAll("St. Francis Xavier Parish", "St.&nbsp;Francis Xavier Parish").replaceAll("St. Mary's Basilica", "St.&nbsp;Mary's Basilica").replaceAll("Desert Financial Arena", "Desert Financial&nbsp;Arena")}</p>
      <p class="glance-rsvp">RSVP by ${escapeHtml(replyByDate(inv.rsvpBy))}</p>
    </div>`;
}

function quote(inv) {
  if (!inv.verse) return "";
  return `<blockquote class="invite-quote"><p>“${escapeHtml(inv.verse)}”</p>${inv.cite ? `<cite>${escapeHtml(inv.cite)}</cite>` : ""}</blockquote>`;
}

function countdown(label = "Countdown") {
  return `
    <div class="countdown-block">
      <p class="caps">${escapeHtml(label)}</p>
      <div class="countdown" id="countdown" aria-live="polite">
        <div class="cd-cell"><span class="cd-num" id="cdDays">00</span><span class="cd-lbl">Days</span></div>
        <div class="cd-cell"><span class="cd-num" id="cdHours">00</span><span class="cd-lbl">Hours</span></div>
        <div class="cd-cell"><span class="cd-num" id="cdMins">00</span><span class="cd-lbl">Mins</span></div>
        <div class="cd-cell"><span class="cd-num" id="cdSecs">00</span><span class="cd-lbl">Secs</span></div>
      </div>
    </div>`;
}

function calendarPair() {
  return `<div class="btn-row">
      <button class="btn" type="button" id="calApple">Apple Calendar</button>
      <a class="btn ghost" id="calGoogle" target="_blank" rel="noopener">Google Calendar</a>
    </div>`;
}

function mapPair(ev) {
  if (!ev || !ev.maps) return "";
  return `<div class="btn-row">
      <a class="btn" data-maps="${escapeHtml(ev.maps)}" data-maps-kind="apple" target="_blank" rel="noopener">Apple Maps</a>
      <a class="btn ghost" data-maps="${escapeHtml(ev.maps)}" data-maps-kind="google" target="_blank" rel="noopener">Google Maps</a>
    </div>`;
}

function detailValue(summary) {
  return escapeHtml(summary)
    .replaceAll("The Phoenician", "The&nbsp;Phoenician")
    .replaceAll("The Farm at South Mountain", "The Farm at South&nbsp;Mountain")
    .replaceAll("St. Francis Xavier Parish", "St.&nbsp;Francis Xavier Parish")
    .replaceAll("St. Mary's Basilica", "St.&nbsp;Mary's Basilica")
    .replaceAll("Arizona Biltmore", "Arizona&nbsp;Biltmore")
    .replaceAll("Desert Financial Arena", "Desert Financial&nbsp;Arena");
}

function detailRow(num, label, summary, extra = "", open = false) {
  const n = String(num).padStart(2, "0");
  if (!extra) {
    const value = summary && summary.html ? summary.html : detailValue(summary);
    return `<div class="detail-row">
      <div class="detail-summary"><span class="detail-num">${n}</span><span class="detail-label">${escapeHtml(label)}</span><span class="detail-value">${value}</span></div>
    </div>`;
  }
  const value = summary && summary.html ? summary.html : detailValue(summary);
  return `<details class="detail-row"${open ? " open" : ""}>
    <summary class="detail-summary"><span class="detail-num">${n}</span><span class="detail-label">${escapeHtml(label)}</span><span class="detail-value">${value}</span><span class="detail-plus" aria-hidden="true"></span></summary>
    <div class="detail-extra">${extra}</div>
  </details>`;
}

function detailsBlock(inv, mark = "") {
  const events = inv.events || [];
  const main = events[0] || {};
  const after = events[1];
  const rows = designOf(inv) === "wedding"
    ? [
        detailRow(1, "Ceremony", whenWhere(main.time, main.venue), `
          <p>${escapeHtml(inv.dateLine)}</p>
          <p>${escapeHtml(main.room || "")}</p>
          <p>${escapeHtml(main.addr || "")}</p>
          <p>Add this event to your calendar.</p>
          ${calendarPair()}
          ${mapPair(main)}
        `, true),
      ]
    : [
        detailRow(1, "Date", inv.dateLine, `<p>Add this event to your calendar.</p>${calendarPair()}`, true),
        detailRow(2, "Time", main.time || "", main.timeNote ? `<p>${escapeHtml(main.timeNote)}</p>` : `<p>${escapeHtml(inv.detailsIntro || "")}</p>`),
        detailRow(3, "Location", main.venue || "", `
          <p>${escapeHtml(main.room || "")}</p>
          <p>${escapeHtml(main.addr || "")}</p>
          ${mapPair(main)}
        `),
      ];
  let n = designOf(inv) === "wedding" ? 2 : 4;
  if (inv.dress) {
    rows.push(detailRow(n, "Dress", inv.dress, inv.dressNote ? `<p>${escapeHtml(inv.dressNote)}</p>` : ""));
    n += 1;
  }
  if (after) {
    const samePlace = after.maps && after.maps === main.maps;
    rows.push(detailRow(n, after.title.replace(/^The\s+/i, ""), whenWhere(after.time, after.venue), `
      <p>${escapeHtml(after.room || "")}</p>
      <p>${escapeHtml(after.addr || "")}</p>
      ${inv.afterNote ? `<p>${escapeHtml(inv.afterNote)}</p>` : ""}
      ${samePlace ? "" : mapPair(after)}
    `));
    n += 1;
  }
  if (designOf(inv) === "wedding") {
    rows.push(detailRow(n, "Stay", "Hotel block", `
      <p>A room block is held at The&nbsp;Phoenician through September 18, 2027.</p>
      <p>Ask for the Hart and Crowe wedding block when you reserve.</p>
    `));
    n += 1;
    rows.push(detailRow(n, "Registry", "Crate & Barrel", `
      <p>Your presence is the gift. A registry is listed for those who wish to give.</p>
      <div class="btn-row"><a class="btn" href="https://www.crateandbarrel.com" target="_blank" rel="noopener">View registry</a></div>
    `));
    n += 1;
    rows.push(detailRow(n, "Notes", "Good to know", `
      <p>Dinner is served at 7:00 PM.</p>
      <p>Children are welcome at the ceremony and the reception.</p>
    `));
  }
  if (designOf(inv) === "baptism") {
    rows.push(detailRow(n, "Godparents", "Marina and James Cole", `
      <p>Marina Cole and James Cole will stand with Elena at her baptism.</p>
    `));
    n += 1;
    rows.push(detailRow(n, "Portrait", "Baby Elena", `
      <figure class="photo-slot photo-slot-filled baptism-baby">
        <img src="/art/premium/baptism-baby.webp" alt="Watercolor illustration of baby Elena">
      </figure>
    `));
  }
  if (designOf(inv) === "graduation" || designOf(inv) === "graduation-architecture") {
    rows.push(detailRow(n, "Portrait", "Senior Portrait", `
      <figure class="photo-slot photo-slot-filled grad-photo">
        <img src="${escapeHtml(inv.photoSrc || "/art/photo/graduation-portrait.webp")}" alt="${escapeHtml(inv.photoAlt || inv.name)}">
      </figure>
    `));
    n += 1;
  }
  if (designOf(inv) === "graduation") {
    rows.push(detailRow(n, "Gifts", "A card is welcome", `
      <p>Your presence is the gift. If you wish to give, a card for Jonah is welcome.</p>
    `));
  }
  if (designOf(inv) === "baby-shower") {
    rows.push(detailRow(n, "Parking", "Courtyard entrance", `
      <p>Park in the Clarendon garage and enter through the courtyard.</p>
    `));
  }
  if (designOf(inv) === "bridal-shower") {
    rows.push(detailRow(n, "Brunch", "Tea and brunch to follow", `
      <p>Tea and brunch will be served under the pepper trees.</p>
    `));
    n += 1;
    rows.push(detailRow(n, "Parking", "Farm entrance", `
      <p>Garden parking is beside the Farm entrance on 32nd Street.</p>
    `));
    n += 1;
    rows.push(detailRow(n, "Hosts", "Margaret and Elise", `
      <p>Nora’s mother and sister are hosting this morning.</p>
    `));
    n += 1;
    rows.push(detailRow(n, "Registry", "See the Registry page", `
      <p>A registry is listed for those who wish to give. Open the Registry page for the shops.</p>
    `));
  }
  if (designOf(inv) === "first-birthday") {
    rows.push(detailRow(n, "Menu", "Brunch and cake", `
      <p>Brunch and cake will be served under the ramada.</p>
    `));
    n += 1;
    rows.push(detailRow(n, "Outdoors", "Morning in the park", `
      <p>The ramada opens onto the lawn. A light blanket is welcome for sitting on the grass.</p>
    `));
  }
  if (designOf(inv) === "quinceanera") {
    rows.push(detailRow(n, "Gifts", "Cards welcome", `
      <p>Your presence is the gift. If you wish to give, a card or envelope is welcome.</p>
    `));
  }
  const timeline = events.length > 1 && designOf(inv) !== "wedding"
    ? `<ol class="event-timeline">${events.map((ev) => `<li><span>${escapeHtml(ev.time)}</span><strong>${escapeHtml(ev.title.replace(/^The\s+/i, ""))}</strong><em>${escapeHtml(ev.venue)}</em></li>`).join("")}</ol>`
    : "";
  return card(`
    ${mark}
    <p class="caps">Details</p>
    <h2 class="heading-serif">The particulars</h2>
    ${timeline}
    <p class="detail-hint">Tap a row to expand</p>
    <div class="detail-list">${rows.join("")}</div>
    <p class="detail-close">Please reply by ${escapeHtml(replyByDate(inv.rsvpBy))}</p>
  `);
}

function hostContact(inv) {
  const rawName = inv.hostContactName || inv.sign || inv.hosts || "The hosts";
  const name = /^The\s/.test(rawName) ? rawName.replace(/^The\s/, "the ") : rawName;
  const email = inv.hostEmail || "";
  const phone = inv.hostPhone || "";
  if (!email && !phone) return "";
  const tel = phone.replace(/[^\d+]/g, "");
  return `<div class="host-contact">
    <p class="caps">Questions?</p>
    <p class="host-name">Contact ${escapeHtml(name)}</p>
    ${email ? `<p><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>` : ""}
    ${phone ? `<p><a href="tel:${escapeHtml(tel)}">${escapeHtml(phone)}</a></p>` : ""}
  </div>`;
}

function countOptions(max = 8, min = 0) {
  return Array.from({ length: max - min + 1 }, (_, n) => `<option>${n + min}</option>`).join("");
}

function rsvpForm(inv, extraFields = "") {
  const meals = Array.isArray(inv.meals) && inv.meals.length
    ? `<div class="field" id="f-meal">
        <span class="lbl">Meal selection</span>
        <div class="meal-picks" id="mealPicks" data-meals="${escapeHtml(inv.meals.join("|"))}">
          <label for="meal-1">Guest 1</label>
          <select id="meal-1" name="meal" data-meal>
            <option value="">Meal selection</option>
            ${inv.meals.map((meal) => `<option>${escapeHtml(meal)}</option>`).join("")}
          </select>
        </div>
        <div class="err">Please choose a meal for each adult.</div>
      </div>`
    : "";
  const dietaryPlaceholder = designOf(inv) === "first-birthday" ? "Allergies or dietary needs" : "Allergies or a dish to avoid";
  const dietary = ["wedding", "quinceanera", "baby-shower", "bridal-shower", "baptism", "first-birthday", "graduation", "graduation-architecture"].includes(designOf(inv))
    ? `<div class="field">
        <label for="dietary">Dietary notes</label>
        <input type="text" id="dietary" name="dietary" maxlength="160" placeholder="${dietaryPlaceholder}">
      </div>`
    : "";
  const party = designOf(inv) === "graduation"
    ? `<div class="field" id="f-party">
        <span class="lbl">Will you stay for the party?</span>
        <div class="choices">
          <label class="choice"><input type="radio" name="party" value="yes"><span>Yes, I will stay</span></label>
          <label class="choice"><input type="radio" name="party" value="no"><span>Ceremony only</span></label>
        </div>
      </div>`
    : "";
  const little = "";
  const gift = ["baby-shower", "bridal-shower"].includes(designOf(inv))
    ? `<div class="field">
        <label for="giftNote">Gift note</label>
        <input type="text" id="giftNote" name="giftNote" maxlength="160" placeholder="A question about the registry">
      </div>`
    : "";
  const godparents = designOf(inv) === "baptism"
    ? `<div class="field">
        <label for="blessing">A blessing for Elena</label>
        <input type="text" id="blessing" name="blessing" maxlength="160" placeholder="Your blessing">
      </div>`
    : "";
  const song = designOf(inv) === "quinceanera"
    ? `<div class="field">
        <label for="songRequest">Song request</label>
        <input type="text" id="songRequest" name="songRequest" maxlength="120" placeholder="A song for the dance floor">
      </div>`
    : "";
  const recipe = designOf(inv) === "bridal-shower"
    ? `<div class="field">
        <label for="recipeNote">A recipe for Nora</label>
        <input type="text" id="recipeNote" name="recipeNote" maxlength="160" placeholder="A favorite dish or kitchen note">
      </div>`
    : "";
  const casual = {
    graduation: ["Count me in", "Can't make it", "Please reply by"],
    "graduation-architecture": ["Count me in", "Can't make it", "Please reply by"],
    "first-birthday": ["We'll be there", "Sorry to miss it", "Please reply by"],
    "baby-shower": ["I'll be there", "Can't make it", "Please reply by"],
    "bridal-shower": ["I'll be there", "Can't make it", "Please reply by"],
  }[designOf(inv)];
  const formalReply = ["wedding", "baptism", "quinceanera"].includes(designOf(inv));
  const yesLabel = casual ? casual[0] : formalReply ? "Joyfully accept" : "Accept";
  const noLabel = casual ? casual[1] : formalReply ? "Regretfully decline" : "Decline";
  const replyLine = casual ? `${casual[2]} ${escapeHtml(replyByDate(inv.rsvpBy))}` : `The favor of a reply is requested by ${escapeHtml(replyByDate(inv.rsvpBy))}`;
  const notePlaceholder = ["graduation", "graduation-architecture"].includes(designOf(inv))
    ? "A wish for the graduate"
    : designOf(inv) === "baptism"
      ? "Notes or questions for the hosts"
      : "A kind word for the hosts";
  const noteLabel = designOf(inv) === "baptism" ? "Notes or questions" : "Message";
  return `
    <div class="rsvp-head">
      <div class="heading-serif">RSVP</div>
      <p class="by">${replyLine}</p>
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
          <label class="choice"><input type="radio" name="attend" value="yes"><span>${yesLabel}</span></label>
          <label class="choice"><input type="radio" name="attend" value="no"><span>${noLabel}</span></label>
        </div>
        <div class="err">Please choose one of the options.</div>
      </div>
      <div class="field-row">
        <div class="field" id="f-adults">
          <label for="adultCount">Adults</label>
          <select id="adultCount" name="adultCount">${countOptions(8, 1)}</select>
        </div>
        <div class="field" id="f-children">
          <label for="childCount">Children</label>
          <select id="childCount" name="childCount">${countOptions(6)}</select>
        </div>
      </div>
      ${meals}
      ${dietary}
      ${party}
      ${little}
      ${gift}
      ${godparents}
      ${song}
      ${recipe}
      ${extraFields}
      <div class="field">
        <label for="note">${noteLabel}</label>
        <textarea id="note" name="note" maxlength="500" placeholder="${notePlaceholder}"></textarea>
      </div>
      <button type="submit" class="btn">Send RSVP</button>
      <p class="err form-err" id="formErr"></p>
    </form>
    <div class="thanks" id="thanks" role="status" aria-live="polite" hidden>
      <div class="thanks-mark" aria-hidden="true">✓</div>
      <div class="script">Thank you</div>
      <p id="thanksText"></p>
      <p class="thanks-saved">${inv.demo ? "This sample reply is not stored." : "Your reply is saved for the hosts."}</p>
      <div class="btn-row">
        <button class="btn" type="button" data-cal="apple">Apple Calendar</button>
        <a class="btn ghost" data-cal="google" target="_blank" rel="noopener">Google Calendar</a>
      </div>
      <div class="btn-row">
        <button class="btn ghost" type="button" id="updateReply">Update your reply</button>
      </div>
    </div>
    <p class="thank-sub">${escapeHtml(inv.thanks).replace(" with you.", " with&nbsp;you.")}</p>
    ${hostContact(inv)}
    <p class="sign">${escapeHtml(String(inv.sign || "").replace(/\s*&\s*/g, " & "))}</p>
    <p class="proto demo-note">${inv.demo ? "Sample invitation" : "Your reply is sent to the hosts."}</p>`;
}

function inviteHead(inv, kicker, showQuote = true) {
  return `
    <p class="caps">${escapeHtml(kicker || inv.kicker || "")}</p>
    ${inv.introLine ? `<p class="formal intro-line">${escapeHtml(inv.introLine)}</p>` : ""}
    <p class="formal">${escapeHtml(inv.formal)}</p>
    <h2 class="script invite-name">${names(inv)}</h2>
    ${glance(inv)}
    ${countdown(inv.countdownLabel || "Until we gather")}
    ${showQuote ? quote(inv) : ""}`;
}

function storyGlyph(kind) {
  const glyphs = {
    letter: `<svg class="story-glyph" viewBox="0 0 36 24" aria-hidden="true"><rect x="2" y="4" width="32" height="18" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 6.5 18 16 33 6.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
    road: `<svg class="story-glyph" viewBox="0 0 36 24" aria-hidden="true"><path d="M4 20c6-2 8-10 14-12s8 2 14-4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 18.5c4-1.4 6-7 11-8.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/></svg>`,
    ring: `<svg class="story-glyph" viewBox="0 0 36 24" aria-hidden="true"><circle cx="18" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M18 4.5 20.2 8h-4.4z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
  };
  return glyphs[kind] || glyphs.ring;
}

function honorIcon(index) {
  const icons = [
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h11.5A2.5 2.5 0 0 1 19 8v11H7.5A2.5 2.5 0 0 1 5 16.5z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 16.5A2.5 2.5 0 0 1 7.5 14H19" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18c4-1 7-6 8-12" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M12 6c2 1 5 1.5 8 1" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="6" r="1.3" fill="currentColor"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3.2 4.2 5.5 7 5.5 10a5.5 5.5 0 1 1-11 0c0-3 2.3-5.8 5.5-10z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
  ];
  return icons[index] || icons[0];
}

function honorsBlock(inv) {
  const honors = inv.achievements || [];
  if (!honors.length) return "";
  return `<div class="honor-block">
    <p class="caps">Honors</p>
    <ul class="honor-list">${honors.map((item, index) => `<li><span class="honor-icon">${honorIcon(index)}</span><span>${escapeHtml(item)}</span></li>`).join("")}</ul>
  </div>`;
}

function weddingPages(inv) {
  const story = inv.story || [];
  return [
    page("invite", card(`
      <img class="crest-mark" src="/art/premium/wedding-crest.webp" alt="Amelia and Julian crest">
      ${inviteHead(inv, inv.kicker)}
    `)),
    page("details", detailsBlock(inv)),
    page("story", card(`
      ${paintedMark("/art/premium/card-wedding-garland.webp", "card-mark painted-mark wedding-painted")}
      <p class="caps">Our story</p>
      <h2 class="heading-serif">How we began</h2>
      ${story.map((item, index) => {
        const glyphs = ["letter", "road", "ring"];
        return `<article class="story-bit">${storyGlyph(glyphs[index] || "ring")}<p class="caps">${escapeHtml(item.year)}</p><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`;
      }).join("")}
    `)),
    page("rsvp", card(rsvpForm(inv))),
  ].join("");
}

function baptismPages(inv) {
  return [
    page("invite", card(`
      <figure class="baptism-frame">
        <img class="border-mark" src="/art/premium/baptism-border.webp" alt="" loading="lazy" decoding="async">
        <span class="baptism-monogram" aria-hidden="true">E</span>
      </figure>
      ${inviteHead(inv, "Holy Baptism")}
      <p class="parents">Daughter of Sofia and Mateo Navarro</p>
      <p class="formal">Godparents: Marina Cole and James Cole</p>
    `)),
    page("details", detailsBlock(inv, `<img class="blessing-mark" src="/art/premium/baptism-dove-line.svg" alt="">`)),
    page("blessing", card(`
      <img class="card-mark hydrangea-line" src="/art/premium/baptism-hydrangea-line.svg" alt="">
      <p class="caps">A blessing</p>
      <h2 class="heading-serif">For this child</h2>
      <p class="verse">May the Lord bless Elena and keep her, make His face shine upon her, be gracious to her, and give her&nbsp;peace.</p>
      <p class="cite">Numbers 6:24–26</p>
      <p class="formal">May Elena grow in kindness and courage, and may she always know she is deeply loved.</p>
      <p class="formal">Marina Cole and James Cole will pray with Elena and guide her as her godparents.</p>
      <p class="formal">The Navarro family is grateful to share this morning of blessing with you.</p>
    `)),
    page("rsvp", card(rsvpForm(inv))),
  ].join("");
}

function birthdayPages(inv) {
  const facts = inv.milestones || [];
  return [
    page("invite", card(`
      <img class="one-cue one-painted" src="/art/premium/birthday-one-painted.webp" alt="">
      <img class="balloon-mark" src="/art/premium/birthday-balloons-painted.webp" alt="" loading="lazy" decoding="async">
      <figure class="photo-slot photo-slot-filled cake-painted">
        <img src="/art/premium/birthday-cake-painted.webp" alt="Painted cake for ${escapeHtml(inv.name)}">
      </figure>
      ${inviteHead(inv, "First birthday")}
      <p class="closing-line">Join us in the park for cake, sunshine, and Milo’s first birthday.</p>
    `)),
    page("year", card(`
      <figure class="photo-slot photo-slot-filled birthday-portrait">
        <img src="/art/premium/birthday-portrait.webp" alt="${escapeHtml(inv.photoAlt || "Milo James Harper")}">
      </figure>
      <p class="caps">This year</p>
      <h2 class="heading-serif">Firsts worth remembering</h2>
      <p class="formal">Here is what Milo has been up to.</p>
      <ul class="milestone-stats">
        <li><strong>28 in</strong><span>Height</span></li>
        <li><strong>21 lb</strong><span>Weight</span></li>
        <li><strong>6</strong><span>Teeth</span></li>
      </ul>
      <ul class="milestone-list">
        ${facts.map((item, index) => {
          const marks = [
            "/art/premium/birthday-mark-word.svg",
            "/art/premium/birthday-mark-steps.svg",
            "/art/premium/birthday-mark-song.svg",
            "/art/premium/birthday-mark-trick.svg",
          ];
          const text = escapeHtml(item.text).replace("every night", "every&nbsp;night");
          return `<li><img class="milestone-mark" src="${marks[index % marks.length]}" alt=""><div><strong>${escapeHtml(item.title)}</strong><span>${text}</span></div></li>`;
        }).join("")}
      </ul>
    `)),
    page("details", detailsBlock(inv)),
    page("rsvp", card(rsvpForm(inv))),
  ].join("");
}

function quincePages(inv) {
  const damas = inv.damas || [];
  const chambelanes = inv.chambelanes || [];
  const padrinos = inv.padrinos || [];
  return [
    page("invite", card(`
      <img class="crest-mark quince-crest" src="/art/premium/quince-crown.webp" alt="Isabella monogram crest">
      ${inviteHead(inv, "Quinceañera")}
    `)),
    page("details", detailsBlock(inv)),
    page("court", card(`
      ${paintedMark("/art/premium/quince-court-fifteen.svg", "card-mark painted-mark quince-painted quince-court-fifteen")}
      <p class="caps court-sticky">By her side</p>
      <h2 class="heading-serif">Court of honor</h2>
      <p class="formal">Isabella is honored to present her court.</p>
      <h3 class="caps">Damas</h3>
      <ul class="court-grid">${damas.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}</ul>
      <h3 class="caps">Chambelanes</h3>
      <ul class="court-grid">${chambelanes.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}</ul>
      <h3 class="caps">Padrinos</h3>
      <ul class="court-grid padrino-grid">${padrinos.map((item) => `<li><strong>${escapeHtml(item.gift)}</strong><span>${escapeHtml(item.names)}</span></li>`).join("")}</ul>
      <p class="formal court-note">The Last Doll marks the transition from girlhood.</p>
    `)),
    page("rsvp", card(rsvpForm(inv))),
  ].join("");
}

function graduationPages(inv) {
  return [
    page("invite", card(`
      <img class="academic-mark academic-hero" src="/art/premium/graduation-academic.webp" alt="Cap, diploma, and laurel for ${escapeHtml(inv.name)}">
      <p class="caps foil-head">${escapeHtml(inv.classYear || "Class")}</p>
      <p class="caps">${escapeHtml(inv.degreeLine || "Graduation")}</p>
      <p class="formal grad-invite-line">Please join us to celebrate the&nbsp;graduation&nbsp;of</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      ${glance(inv)}
      ${countdown(inv.countdownLabel || "Until we gather")}
      ${quote(inv)}
    `)),
    page("details", detailsBlock(inv)),
    page("reflection", card(`
      <img class="academic-mark academic-hero" src="/art/premium/graduation-academic.webp" alt="">
      <p class="caps">A reflection</p>
      <h2 class="heading-serif">Four years, then this evening</h2>
      <p class="formal">${escapeHtml(inv.familyLine || "We are proud of the work that brought him here.").replace(" with us.", " with&nbsp;us.")}</p>
      ${honorsBlock(inv)}
      <p class="closing-line">Please join us as Jonah walks across the stage, then stay for dinner at home.</p>
    `)),
    page("rsvp", card(rsvpForm(inv))),
  ].join("");
}

function architecturePages(inv) {
  return [
    page("invite", card(`
      <p class="sheet-kicker">Sheet A-00 · Invitation</p>
      <p class="caps">${escapeHtml(inv.degreeLine || "Bachelor of Architecture")}</p>
      <figure class="grad-photo architecture-portrait"><img src="${escapeHtml(inv.photoSrc)}" alt="${escapeHtml(inv.photoAlt || inv.name)}"></figure>
      ${inviteHead(inv, inv.schoolLine || "Architecture")}
    `)),
    page("details", card(`
      <p class="sheet-kicker">Sheet A-01 · Particulars</p>
      <p class="caps">Details</p>
      <h2 class="heading-serif">The particulars</h2>
      <p class="detail-hint">Tap a row to expand</p>
      <div class="detail-list">
        ${detailRow(1, "Date", inv.dateLine, `<p>Add this event to your calendar.</p>${calendarPair()}`, true)}
        ${detailRow(2, "Time", (inv.events || [])[0]?.time || "", `<p>${escapeHtml(inv.detailsIntro || "")}</p>`)}
        ${detailRow(3, "Location", (inv.events || [])[0]?.venue || "", `
          <p>${escapeHtml((inv.events || [])[0]?.room || "")}</p>
          <p>${escapeHtml((inv.events || [])[0]?.addr || "")}</p>
          <p>Park in the Clarendon garage.</p>
          ${mapPair((inv.events || [])[0])}
        `)}
        ${inv.dress ? detailRow(4, "Dress", inv.dress, inv.dressNote ? `<p>${escapeHtml(inv.dressNote)}</p>` : "") : ""}
      </div>
      <p class="detail-close">Please reply by ${escapeHtml(replyByDate(inv.rsvpBy))}</p>
      <div class="title-block" aria-label="Drawing title block">
        <div><span>Project</span><strong>Mira Solis</strong></div>
        <div><span>Hosts</span><strong>Elena &amp; Rafael</strong></div>
        <div><span>Scale</span><strong>1:1</strong></div>
        <div><span>Sheet</span><strong>A-01</strong></div>
      </div>
    `)),
    page("reflection", card(`
      <p class="sheet-kicker">Sheet A-02 · Studio</p>
      <p class="caps">A reflection</p>
      <h2 class="heading-serif">The studio years</h2>
      <p class="formal">Mira’s final studio asked how shade and housing can share a Phoenix block.</p>
      ${honorsBlock(inv)}
      <figure class="photo-slot photo-slot-filled grad-photo architecture-model">
        <img src="/art/premium/architecture-studio-model.webp" alt="Studio drawing of Mira's final model">
      </figure>
      <p>Drawings and the model will be on view at dinner.</p>
      <div class="title-block" aria-label="Drawing title block">
        <div><span>Project</span><strong>Mira Solis</strong></div>
        <div><span>Hosts</span><strong>Elena &amp; Rafael</strong></div>
        <div><span>Scale</span><strong>1:1</strong></div>
        <div><span>Sheet</span><strong>A-02</strong></div>
      </div>
    `)),
    page("rsvp", card(`${rsvpForm(inv)}
      <div class="title-block title-block-foot" aria-label="Drawing title block">
        <div><span>Project</span><strong>Mira Solis</strong></div>
        <div><span>Sheet</span><strong>A-03</strong></div>
        <div><span>Rev</span><strong>Final</strong></div>
        <div><span>Scale</span><strong>1:1</strong></div>
      </div>`)),
  ].join("");
}

function babyPages(inv) {
  const registry = inv.registry || [];
  return [
    page("invite", card(`
      <img class="nursery-mark" src="/art/premium/baby-nursery.webp" alt="Nursery crib with a sage blanket" loading="lazy" decoding="async">
      ${inviteHead(inv, "Baby shower", false)}
      <p class="parent-note">${escapeHtml(inv.parentNote || "")}</p>
    `)),
    page("details", detailsBlock(inv)),
    page("registry", card(`
      <img class="card-mark olive-sprig" src="/art/premium/olive-sprig.webp" alt="" loading="lazy" decoding="async">
      <p class="caps">Gifts</p>
      <h2 class="heading-serif">Registry</h2>
      <p class="sub">${escapeHtml(inv.registryNote || "Your presence is the greatest gift. A registry is listed for those who wish to give.")}</p>
      <p class="formal">Books for baby: bring a favorite picture book, and we will write your name inside.</p>
      <ul class="registry-list">
        ${registry.filter((item) => item.label !== "Meal Train").map((item) => `<li><a class="btn" href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a><span>${escapeHtml(item.note)}</span></li>`).join("")}
      </ul>
      ${registry.filter((item) => item.label === "Meal Train").map((item) => `
        <div class="meal-train">
          <p class="caps">A gift after arrival</p>
          <h3 class="heading-serif">Meal Train</h3>
          <p class="sub">${escapeHtml(item.note)}</p>
          <a class="btn" href="${escapeHtml(item.href)}" target="_blank" rel="noopener">Meal Train</a>
        </div>`).join("")}
    `)),
    page("rsvp", card(`${rsvpForm(inv)}<p class="end-ornament" aria-hidden="true">✦</p>`)),
  ].join("");
}

function bridalPages(inv) {
  const registry = inv.registry || [];
  return [
    page("invite", card(`
      <img class="crest-mark bridal-crest" src="/art/premium/bridal-monogram.webp" alt="Nora monogram with garden roses">
      ${inviteHead(inv, "Bridal shower", false)}
      <p class="parent-note">${escapeHtml(inv.brideNote || "")}</p>
    `)),
    page("details", detailsBlock(inv)),
    page("registry", card(`
      <img class="teacup-mark" src="/art/premium/bridal-teacup.svg" alt="" loading="lazy" decoding="async">
      <p class="caps">For the new home</p>
      <h2 class="heading-serif">Registry</h2>
      <ul class="registry-stationery">
        ${registry.map((item) => `<li><a class="btn" href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a><em>${escapeHtml(item.note)}</em></li>`).join("")}
      </ul>
    `)),
    page("rsvp", card(rsvpForm(inv))),
  ].join("");
}

const RENDERERS = {
  wedding: weddingPages,
  baptism: baptismPages,
  "first-birthday": birthdayPages,
  quinceanera: quincePages,
  graduation: graduationPages,
  "graduation-architecture": architecturePages,
  "baby-shower": babyPages,
  "bridal-shower": bridalPages,
};

export function renderJourneyPages(inv) {
  const render = RENDERERS[designOf(inv)];
  return render ? render(inv) : "";
}

export function renderJourneyNav(inv) {
  const journey = journeyFor(inv);
  if (!journey) return "";
  const links = journey.pages.map((item, index) => {
    const on = index === 0 ? " on" : "";
    const cue = designOf(inv) === "graduation-architecture"
      ? `<small>${escapeHtml({ invite: "Invite", details: "Details", reflection: "Studio", rsvp: "RSVP" }[item.id] || "")}</small>`
      : "";
    return `<a href="#${item.id}" data-tab="${item.id}" class="${on.trim()}">${escapeHtml(item.label)}${cue}</a>`;
  }).join("");
  const dots = journey.pages.map((_, index) => `<i class="${index === 0 ? "on" : ""}"></i>`).join("");
  const lang = designOf(inv) === "quinceanera"
    ? `<button class="lang-toggle" id="langToggle" type="button" aria-pressed="false">Español</button>`
    : "";
  return `<nav class="tabs blessing-tabs" aria-label="Invitation sections">${links}</nav>
    <div class="story-progress" aria-hidden="true"><i></i></div>
    <p class="page-dots" aria-hidden="true">${dots}</p>
    <p class="page-count" id="pageCount">1 of ${journey.pages.length}</p>
    ${lang}
    <p class="journey-hint">${escapeHtml(journey.hint)}</p>`;
}
