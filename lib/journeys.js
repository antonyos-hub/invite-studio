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
      { id: "invite", label: "Invite" },
      { id: "mass", label: "Mass" },
      { id: "court", label: "Court" },
      { id: "reception", label: "Reception" },
      { id: "rsvp", label: "RSVP" },
    ],
  },
  graduation: {
    nav: "tabs",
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

function countdown(quiet = false) {
  const calendar = quiet
    ? `<p class="cal-quiet"><button type="button" id="calApple">Add to calendar</button><span aria-hidden="true"> · </span><a id="calGoogle" target="_blank" rel="noopener">Google</a></p>`
    : `<div class="btn-row">
      <button class="btn" type="button" id="calApple">Apple Calendar</button>
      <a class="btn ghost" id="calGoogle" target="_blank" rel="noopener">Google Calendar</a>
    </div>`;
  return `
    <div class="countdown${quiet ? " countdown-quiet" : ""}" id="countdown" aria-live="polite">
      <div class="cd-cell"><span class="cd-num" id="cdDays">00</span><span class="cd-lbl">Days</span></div>
      <div class="cd-cell"><span class="cd-num" id="cdHours">00</span><span class="cd-lbl">Hours</span></div>
      <div class="cd-cell"><span class="cd-num" id="cdMins">00</span><span class="cd-lbl">Mins</span></div>
      <div class="cd-cell"><span class="cd-num" id="cdSecs">00</span><span class="cd-lbl">Secs</span></div>
    </div>
    ${calendar}`;
}

function noteMotif(kind = "booties") {
  const src = kind === "rattle" ? "/art/premium/baby-rattle.svg" : "/art/premium/baby-booties.svg";
  return `<img class="card-mark note-motif" src="${src}" alt="">`;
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

function bridalCard(inner, mark = "") {
  return `<div class="card floral-frame">
    <img class="frame-corner frame-tl" src="/art/premium/bridal-frame-corner.svg" alt="">
    <img class="frame-corner frame-tr" src="/art/premium/bridal-frame-corner.svg" alt="">
    <img class="frame-corner frame-bl" src="/art/premium/bridal-frame-corner.svg" alt="">
    <img class="frame-corner frame-br" src="/art/premium/bridal-frame-corner.svg" alt="">
    ${mark}${inner}
  </div>`;
}

function journeyMark(inv) {
  const marks = {
    baptism: `<img class="card-mark dove-mark" src="/art/premium/baptism-dove-line.svg" alt="">`,
    wedding: `<img class="card-mark wedding-motif" src="/art/premium/wedding-laurel-left.webp" alt="">`,
    "baby-shower": `<img class="card-mark olive-mark note-motif" src="/art/premium/baby-booties.svg" alt="">`,
    "bridal-shower": `<img class="card-mark floral-line" src="/art/premium/bridal-floral-line.svg" alt="">`,
    "first-birthday": `<img class="card-mark one-cue" src="/art/premium/birthday-one-cue.svg" alt="">`,
    quinceanera: `<img class="card-mark court-line" src="/art/premium/quince-court-line.svg" alt="">`,
    graduation: `<img class="card-mark" src="/art/premium/graduation-cap-line.svg" alt="">`,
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
    <p class="sign">${escapeHtml(inv.sign)}</p>`;
}

function weddingPages(inv) {
  const story = inv.story || [];
  const schedule = inv.schedule || [];
  return [
    page("monogram", card(`
      <p class="formal">${escapeHtml(inv.formal)}</p>
      <p class="monogram-mark foil-edge">${escapeHtml(inv.letter || "A · J")}</p>
      <h2 class="script invite-name foil-name">${names(inv)}</h2>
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
      <img class="card-mark hydrangea-line" src="/art/premium/baptism-hydrangea-line.svg" alt="">
      <p class="caps">A blessing</p>
      <p class="verse">“${escapeHtml(inv.verse)}”</p>
      <p class="cite">${escapeHtml(inv.cite)}</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="formal">${escapeHtml(inv.hosts)}</p>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
    `)),
    page("ceremony", card(`
      <img class="card-mark hydrangea-line" src="/art/premium/baptism-hydrangea-line.svg" alt="">
      <p class="caps">At the baptismal font</p>
      <h2 class="heading-serif">The ceremony</h2>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      ${countdown()}
      ${ceremony ? eventBlock(ceremony) : ""}
    `)),
    page("reception", card(`
      <img class="card-mark dove-mark" src="/art/premium/baptism-dove-line.svg" alt="">
      <p class="caps">After the blessing</p>
      <h2 class="heading-serif">The reception</h2>
      <p class="sub">${escapeHtml(inv.receptionNote || "Please stay for lunch.")}</p>
      ${reception ? eventBlock(reception) : ""}
    `)),
    page("rsvp", `<img class="card-mark baptism-cross-line" src="/art/premium/baptism-cross-line.svg" alt="">${rsvpForm(inv)}`),
  ].join("");
}

function birthdayPages(inv) {
  const facts = inv.milestones || [];
  const photo = page("photo", card(`
      <img class="one-cue" src="/art/premium/birthday-one-cue.svg" alt="">
      <p class="caps">One whole year</p>
      <figure class="photo-slot photo-slot-filled">
        <img src="/art/premium/birthday-line-cake.svg" alt="Hand-drawn cake for Milo's first birthday">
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
      <img class="card-mark one-cue" src="/art/premium/birthday-one-cue.svg" alt="">
      <p class="caps">This year</p>
      <h2 class="heading-serif">Fun facts and firsts</h2>
      <ul class="milestone-list">
        ${facts.map((item, index) => {
          const marks = [
            "/art/premium/birthday-mark-word.svg",
            "/art/premium/birthday-mark-steps.svg",
            "/art/premium/birthday-mark-song.svg",
            "/art/premium/birthday-mark-trick.svg",
          ];
          return `<li><img class="milestone-mark" src="${marks[index % marks.length]}" alt=""><div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.text)}</span></div></li>`;
        }).join("")}
      </ul>
    `)),
    page("rsvp", rsvpForm(inv)),
  ].join("");
}

function quincePages(inv) {
  const mass = (inv.events || [])[0];
  const reception = (inv.events || [])[1];
  const damas = inv.damas || [];
  const chambelanes = inv.chambelanes || [];
  const padrinos = inv.padrinos || [];
  return [
    page("invite", card(`
      <img class="card-mark opening-line" src="/art/premium/quince-opening-line.svg" alt="">
      <p class="caps">Quinceañera</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="verse">“${escapeHtml(inv.verse)}”</p>
      <p class="cite">${escapeHtml(inv.cite)}</p>
      <p class="formal">${escapeHtml(inv.hosts)}</p>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
    `)),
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
      <h3 class="caps">Damas</h3>
      <ul class="court-list">${damas.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}</ul>
      <h3 class="caps">Chambelanes</h3>
      <ul class="court-list">${chambelanes.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}</ul>
      <h3 class="caps">Padrinos</h3>
      <ul class="court-list">${padrinos.map((item) => `<li><strong>${escapeHtml(item.gift)}</strong><span>${escapeHtml(item.names)}</span></li>`).join("")}</ul>
    `, journeyMark(inv))),
    page("reception", card(`
      <p class="caps">The reception</p>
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
      <p class="caps foil-head">${escapeHtml(inv.classYear || "Class")}</p>
      <figure class="grad-photo printed-portrait illustrated-portrait"><img src="/art/premium/graduation-portrait-line.svg" alt="Illustrated portrait of ${escapeHtml(inv.name)}"></figure>
      <h2 class="script invite-name foil-head">${names(inv)}</h2>
      <ul class="honor-list">${honors.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    `)),
    page("ceremony", card(`
      <img class="card-mark program-line" src="/art/premium/graduation-program-line.svg" alt="">
      <p class="caps">Commencement</p>
      <h2 class="heading-serif">The ceremony</h2>
      ${countdown(true)}
      ${ceremony ? eventBlock(ceremony) : ""}
    `)),
    page("party", card(`
      <img class="card-mark program-line" src="/art/premium/graduation-cap-line.svg" alt="">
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
    `, noteMotif("booties"))),
    page("details", card(`
      <p class="caps">The afternoon</p>
      <h2 class="heading-serif">Lunch in the courtyard</h2>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      ${countdown(true)}
      ${(inv.events || []).map((ev) => `
        <p class="dress-line">${escapeHtml(ev.venue)}</p>
        <p class="sub">${escapeHtml(ev.time)} · ${escapeHtml(ev.room)}</p>
        <p class="sub">${escapeHtml(ev.addr)}</p>
        <p class="map-quiet"><a data-maps="${escapeHtml(ev.maps)}" data-maps-kind="google" target="_blank" rel="noopener">Google Maps</a> · <a data-maps="${escapeHtml(ev.maps)}" data-maps-kind="apple" target="_blank" rel="noopener">Apple Maps</a></p>
      `).join("")}
    `, noteMotif("rattle"))),
    page("registry", card(`
      <p class="caps">If you wish</p>
      <h2 class="heading-serif">Registry</h2>
      <p class="sub">${escapeHtml(inv.registryNote || "Presence is the gift. A registry is listed for those who asked.")}</p>
      <ul class="registry-list">
        ${registry.map((item) => `<li><a href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a><span>${escapeHtml(item.note)}</span></li>`).join("")}
      </ul>
    `, noteMotif("booties"))),
    page("rsvp", `${noteMotif("rattle")}${rsvpForm(inv)}`),
  ].join("");
}

function bridalPages(inv) {
  const registry = inv.registry || [];
  return [
    page("bride", bridalCard(`
      <p class="caps">Honoring</p>
      <h2 class="script invite-name">${names(inv)}</h2>
      <p class="parent-note">${escapeHtml(inv.brideNote || "")}</p>
      <p class="date-line">${escapeHtml(inv.dateLine)}</p>
      <p class="dress-line">${escapeHtml(inv.dress || "Garden dress")}</p>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
    `, journeyMark(inv))),
    page("tea", bridalCard(`
      <p class="caps">The table</p>
      <h2 class="heading-serif">Brunch and tea</h2>
      <p class="sub">${escapeHtml(inv.detailsIntro)}</p>
      <p class="dress-line">${escapeHtml(inv.dress || "Garden dress")}</p>
      ${countdown()}
      ${(inv.events || []).map(eventBlock).join("")}
    `, journeyMark(inv))),
    page("registry", bridalCard(`
      <p class="caps">For the new home</p>
      <h2 class="heading-serif">Registry</h2>
      <ul class="registry-stationery">
        ${registry.map((item) => `<li><span class="reg-kicker">Kindly noted</span><a href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a><em>${escapeHtml(item.note)}</em></li>`).join("")}
      </ul>
    `, journeyMark(inv))),
    page("rsvp", `<div class="floral-frame rsvp-frame"><img class="frame-corner frame-tl" src="/art/premium/bridal-frame-corner.svg" alt=""><img class="frame-corner frame-tr" src="/art/premium/bridal-frame-corner.svg" alt=""><img class="frame-corner frame-bl" src="/art/premium/bridal-frame-corner.svg" alt=""><img class="frame-corner frame-br" src="/art/premium/bridal-frame-corner.svg" alt="">${rsvpForm(inv)}</div>`),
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
