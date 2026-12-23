import { escapeHtml } from "./invites.js";

export const FLAGSHIP_SLUGS = [
  "baptism",
  "wedding",
  "graduation",
  "quinceanera",
  "baby-shower",
  "first-birthday",
  "bridal-shower",
];

const JOURNEYS = {
  wedding: {
    nav: "swipe",
    hint: "Swipe to turn the pages",
    pages: [
      { id: "monogram", label: "Card" },
      { id: "story", label: "Story" },
      { id: "schedule", label: "Schedule" },
      { id: "venue", label: "Venue" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  baptism: {
    nav: "scroll",
    hint: "Scroll the blessing",
    pages: [
      { id: "blessing", label: "Blessing" },
      { id: "ceremony", label: "Ceremony" },
      { id: "reception", label: "Reception" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  "first-birthday": {
    nav: "stack",
    hint: "Turn the stack",
    pages: [
      { id: "photo", label: "Photo" },
      { id: "party", label: "Party" },
      { id: "milestones", label: "Year" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  quinceanera: {
    nav: "tabs",
    hint: "Choose a chapter",
    pages: [
      { id: "mass", label: "Mass" },
      { id: "court", label: "Court" },
      { id: "reception", label: "Reception" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  graduation: {
    nav: "rail",
    hint: "Follow the program",
    pages: [
      { id: "portrait", label: "Honor" },
      { id: "ceremony", label: "Ceremony" },
      { id: "party", label: "Party" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  "baby-shower": {
    nav: "notes",
    hint: "Tap to open the next note",
    pages: [
      { id: "note", label: "Note" },
      { id: "details", label: "Details" },
      { id: "registry", label: "Registry" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  "bridal-shower": {
    nav: "menu",
    hint: "Choose from the tea menu",
    pages: [
      { id: "bride", label: "Bride" },
      { id: "tea", label: "Tea" },
      { id: "registry", label: "Registry" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
};

export function journeyFor(slug) {
  return JOURNEYS[slug] || null;
}

function eventBlock(ev) {
  return `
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
    </div>`;
}

function countdown() {
  return `
    <div class="countdown" id="countdown" aria-live="polite">
      <div class="cd-cell"><span class="cd-num" id="cdDays">00</span><span class="cd-lbl">Days</span></div>
      <div class="cd-cell"><span class="cd-num" id="cdHours">00</span><span class="cd-lbl">Hours</span></div>
      <div class="cd-cell"><span class="cd-num" id="cdMins">00</span><span class="cd-lbl">Mins</span></div>
      <div class="cd-cell"><span class="cd-num" id="cdSecs">00</span><span class="cd-lbl">Secs</span></div>
    </div>
    <div class="btn-row">
      <button class="btn" type="button" id="calApple">Apple Calendar</button>
      <a class="btn ghost" id="calGoogle" target="_blank" rel="noopener">Google Calendar</a>
    </div>`;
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

function journeyMark(inv) {
  const marks = {
    baptism: "",
    wedding: `<img class="card-mark wedding-motif" src="/art/premium/wedding-laurel-left.webp" alt="">`,
    "baby-shower": `<img class="card-mark olive-mark" src="/art/premium/olive-sprig.webp" alt="">`,
    "bridal-shower": `<img class="card-mark rose-mark" src="/art/painted/roses.webp" alt="">`,
    "first-birthday": `<img class="card-mark" src="/art/premium/birthday-cake.svg" alt="">`,
    quinceanera: `<span class="card-divider" aria-hidden="true"><i></i><b>♛</b><i></i></span>`,
    graduation: `<img class="card-mark" src="/art/premium/graduation-laurel.webp" alt="">`,
  };
  return marks[inv.slug] || "";
}

function rsvpForm(inv, extraFields = "") {
  const meals = Array.isArray(inv.meals) && inv.meals.length
    ? `<div class="field" id="f-meal">
        <label for="meal">Meal choice</label>
        <select id="meal" name="meal">
          <option value="">Choose a plate</option>
          ${inv.meals.map((meal) => `<option>${escapeHtml(meal)}</option>`).join("")}
        </select>
        <div class="err">Please choose a meal.</div>
      </div>`
    : "";
  return `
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
      </div>
      ${meals}
      ${extraFields}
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
    <p class="thank-sub">${escapeHtml(inv.thanks)}</p>
    <p class="sign">${escapeHtml(inv.sign)}</p>
    <p class="foot-links">
      ${inv.welcomeSign ? `<a class="back-shop" href="/${escapeHtml(inv.slug)}/welcome${inv.colorKey && inv.colorKey !== inv.defaultColor ? `?color=${escapeHtml(inv.colorKey)}` : ""}">Welcome sign</a>` : ""}
      <a class="back-shop" href="/">Back to Sealed &amp; Sweet</a>
    </p>`;
}

function weddingPages(inv) {
  const story = inv.story || [];
  const schedule = inv.schedule || [];
  return [
    page("monogram", card(`
      <p class="formal">${escapeHtml(inv.formal)}</p>
      <p class="monogram-mark">${escapeHtml(inv.letter || "A · J")}</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="event-kicker">${escapeHtml(inv.kicker)}</p>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="sub">${escapeHtml((inv.events || [])[0]?.venue || inv.location || "")}</p>
      <p class="formal">${escapeHtml((inv.inviteFoot || "").replace(/^Black tie\.\s*/i, "") || "The evening runs late.")}</p>
    `, journeyMark(inv))),
    page("story", card(`
      <p class="caps">Our story</p>
      <h2 class="heading-serif">How we began</h2>
      ${story.map((item) => `<article class="story-bit"><p class="caps">${escapeHtml(item.year)}</p><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`).join("")}
    `)),
    page("schedule", card(`
      <p class="caps">The evening</p>
      <h2 class="heading-serif">Schedule of events</h2>
      ${countdown()}
      <ol class="schedule-list">
        ${schedule.map((item) => `<li><span>${escapeHtml(item.time)}</span><strong>${escapeHtml(item.title)}</strong><em>${escapeHtml(item.note)}</em></li>`).join("")}
      </ol>
    `)),
    page("venue", card(`
      <p class="caps">Arrival</p>
      <h2 class="heading-serif">Venue and dress</h2>
      <p class="dress-line">${escapeHtml(inv.dress || "Black tie")}</p>
      <p class="sub">${escapeHtml(inv.dressNote || "")}</p>
      ${(inv.events || []).map(eventBlock).join("")}
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function baptismPages(inv) {
  const ceremony = (inv.events || [])[0];
  const reception = (inv.events || [])[1];
  return [
    page("blessing", card(`
      <p class="caps">A blessing</p>
      <p class="verse">“${escapeHtml(inv.verse)}”</p>
      <p class="cite">${escapeHtml(inv.cite)}</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="formal">${escapeHtml(inv.hosts)}</p>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      ${ceremony ? `<p class="dress-line">${escapeHtml(ceremony.venue)}</p><p class="sub">${escapeHtml(ceremony.time)} · ${escapeHtml(ceremony.room)}</p>` : ""}
    `, journeyMark(inv))),
    page("ceremony", card(`
      <p class="caps">At the font</p>
      <h2 class="heading-serif">The ceremony</h2>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      ${countdown()}
      ${ceremony ? eventBlock(ceremony) : ""}
    `)),
    page("reception", card(`
      <p class="caps">After the blessing</p>
      <h2 class="heading-serif">The reception</h2>
      <p class="sub">${escapeHtml(inv.receptionNote || "Please stay for lunch.")}</p>
      ${reception ? eventBlock(reception) : ""}
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function birthdayPages(inv) {
  const facts = inv.milestones || [];
  const photo = page("photo", card(`
      <p class="caps">One whole year</p>
      <figure class="photo-slot">
        <span class="photo-slot-name">${escapeHtml((inv.nameLines && inv.nameLines[0]) || inv.letter || "Milo")}</span>
        <span class="photo-slot-note">A photograph belongs here</span>
      </figure>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
    `));
  return [
    photo,
    page("party", card(`
      <p class="caps">The party</p>
      <h2 class="heading-serif">Cake at four</h2>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      ${countdown()}
      ${(inv.events || []).map(eventBlock).join("")}
    `, journeyMark(inv))),
    page("milestones", card(`
      <p class="caps">This year</p>
      <h2 class="heading-serif">Fun facts and firsts</h2>
      <ul class="milestone-list">
        ${facts.map((item) => `<li><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.text)}</span></li>`).join("")}
      </ul>
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function quincePages(inv) {
  const mass = (inv.events || [])[0];
  const reception = (inv.events || [])[1];
  const court = inv.court || [];
  const padrinos = inv.padrinos || [];
  return [
    page("mass", card(`
      <p class="caps">The Mass</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="verse">“${escapeHtml(inv.verse)}”</p>
      <p class="cite">${escapeHtml(inv.cite)}</p>
      ${countdown()}
      ${mass ? eventBlock(mass) : ""}
    `)),
    page("court", card(`
      <p class="caps">With her</p>
      <h2 class="heading-serif">Court of honor</h2>
      <ul class="court-list">${court.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}</ul>
      <h3 class="caps">Padrinos</h3>
      <ul class="court-list">${padrinos.map((item) => `<li><strong>${escapeHtml(item.gift)}</strong><span>${escapeHtml(item.names)}</span></li>`).join("")}</ul>
    `)),
    page("reception", card(`
      <p class="caps">The evening</p>
      <h2 class="heading-serif">Reception</h2>
      <p class="dress-line">${escapeHtml(inv.dress || "Formal attire")}</p>
      <ol class="schedule-list">
        <li><span>7:00</span><strong>Entrada</strong><em>Isabella enters with her court.</em></li>
        <li><span>7:30</span><strong>Vals</strong><em>The waltz with her father, then the court.</em></li>
        <li><span>8:00</span><strong>Brindis</strong><em>A toast from her parents.</em></li>
        <li><span>8:30</span><strong>Cena</strong><em>Dinner is served.</em></li>
      </ol>
      ${reception ? eventBlock(reception) : ""}
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function graduationPages(inv) {
  const ceremony = (inv.events || [])[0];
  const party = (inv.events || [])[1];
  const honors = inv.achievements || [];
  return [
    page("portrait", card(`
      <p class="caps">${escapeHtml(inv.classYear || "Class")}</p>
      ${inv.photoSrc ? `<figure class="grad-photo"><img src="${escapeHtml(inv.photoSrc)}" alt="${escapeHtml(inv.photoAlt || inv.name)}"></figure>` : ""}
      <h2 class="script invite-name">${names(inv)}</h2>
      <ul class="honor-list">${honors.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    `)),
    page("ceremony", card(`
      <p class="caps">Commencement</p>
      <h2 class="heading-serif">The ceremony</h2>
      ${countdown()}
      ${ceremony ? eventBlock(ceremony) : ""}
    `)),
    page("party", card(`
      <p class="caps">After the recessional</p>
      <h2 class="heading-serif">The party</h2>
      <p class="sub">${escapeHtml(inv.partyNote || "")}</p>
      ${party ? eventBlock(party) : ""}
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function babyPages(inv) {
  const registry = inv.registry || [];
  return [
    page("note", card(`
      <p class="caps">From her sisters</p>
      <p class="verse">“${escapeHtml(inv.verse)}”</p>
      <p class="cite">${escapeHtml(inv.cite)}</p>
      <p class="parent-note">${escapeHtml(inv.parentNote || "")}</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
    `, journeyMark(inv))),
    page("details", card(`
      <p class="caps">The afternoon</p>
      <h2 class="heading-serif">Shower details</h2>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      ${countdown()}
      ${(inv.events || []).map(eventBlock).join("")}
    `)),
    page("registry", card(`
      <p class="caps">If you wish</p>
      <h2 class="heading-serif">Registry</h2>
      <p class="sub">${escapeHtml(inv.registryNote || "Presence is the gift. A registry is listed for those who asked.")}</p>
      <ul class="registry-list">
        ${registry.map((item) => `<li><a href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a><span>${escapeHtml(item.note)}</span></li>`).join("")}
      </ul>
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function bridalPages(inv) {
  const registry = inv.registry || [];
  return [
    page("bride", card(`
      <p class="caps">Honoring</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="parent-note">${escapeHtml(inv.brideNote || "")}</p>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="dress-line">${escapeHtml(inv.dress || "Garden dress")}</p>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
    `, journeyMark(inv))),
    page("tea", card(`
      <p class="caps">The table</p>
      <h2 class="heading-serif">Brunch and tea</h2>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      <p class="dress-line">${escapeHtml(inv.dress || "Garden dress")}</p>
      ${countdown()}
      ${(inv.events || []).map(eventBlock).join("")}
    `)),
    page("registry", card(`
      <p class="caps">For the new home</p>
      <h2 class="heading-serif">Registry</h2>
      <ul class="registry-list">
        ${registry.map((item) => `<li><a href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a><span>${escapeHtml(item.note)}</span></li>`).join("")}
      </ul>
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

const RENDERERS = {
  wedding: weddingPages,
  baptism: baptismPages,
  "first-birthday": birthdayPages,
  quinceanera: quincePages,
  graduation: graduationPages,
  "baby-shower": babyPages,
  "bridal-shower": bridalPages,
};

export function renderJourneyPages(inv) {
  const render = RENDERERS[inv.slug];
  return render ? render(inv) : "";
}

export function renderJourneyNav(inv) {
  const journey = journeyFor(inv.slug);
  if (!journey) return "";
  const links = journey.pages.map((item, index) => {
    const on = index === 0 ? " on" : "";
    return `<a href="#${item.id}" data-tab="${item.id}" class="${on.trim()}">${escapeHtml(item.label)}</a>`;
  }).join("");
  if (journey.nav === "scroll") {
    return `<nav class="tabs blessing-tabs" aria-label="Blessing">${links}</nav>
      <div class="story-progress" aria-hidden="true"><i></i></div>
      <p class="journey-hint">${escapeHtml(journey.hint)}</p>`;
  }
  if (journey.nav === "swipe") {
    return `<nav class="swipe-nav" aria-label="Invitation pages">
      <button type="button" class="swipe-btn" data-dir="-1" aria-label="Previous page">Prev</button>
      <div class="swipe-dots">${journey.pages.map((item, index) => `<button type="button" data-tab="${item.id}" class="${index === 0 ? "on" : ""}" aria-label="${escapeHtml(item.label)}"></button>`).join("")}</div>
      <button type="button" class="swipe-btn" data-dir="1" aria-label="Next page">Next</button>
    </nav>`;
  }
  if (journey.nav === "stack" || journey.nav === "notes") {
    return `<nav class="stack-nav" aria-label="Invitation cards">
      <button type="button" class="swipe-btn" data-dir="-1">Back</button>
      <p class="journey-hint">${escapeHtml(journey.hint)}</p>
      <button type="button" class="swipe-btn" data-dir="1">Next</button>
    </nav>`;
  }
  if (journey.nav === "rail") {
    return `<nav class="chapter-rail" aria-label="Program">${links}</nav>`;
  }
  if (journey.nav === "menu") {
    return `<nav class="tea-menu" aria-label="Tea menu">${links}</nav>`;
  }
  return `<nav class="tabs" aria-label="Sections">${links}</nav>`;
}
