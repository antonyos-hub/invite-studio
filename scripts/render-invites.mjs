import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const invites = [
  {
    slug: "baptism",
    theme: "baptism",
    fonts: "family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Italianno&display=swap",
    title: "Elena's Baptism",
    ogTitle: "Elena's Baptism · Petal & Seal",
    ogDesc: "A dusty-blue baptism invitation with hydrangeas, silver seal, and a tap-to-open envelope.",
    lead: "You are invited to",
    coverTitle: "Elena's Baptism",
    coverSub: "A blessed beginning",
    seal: "cross",
    letter: "Elena",
    hosts: "Sofia & Mateo Navarro",
    formal: "Together with joyful hearts,",
    name: "Elena Rose Navarro",
    kicker: "Holy Baptism",
    dateLine: "Saturday, April 17, 2027",
    art: "hydrangea",
    startISO: "2027-04-17T18:00:00.000Z",
    endISO: "2027-04-17T21:00:00.000Z",
    calendarTitle: "Elena Rose Navarro Baptism",
    calendarDetails: "Ceremony at 11:00 AM, reception to follow. Demo invitation from Petal & Seal.",
    location: "St. Francis Xavier Parish, 4715 N Central Ave, Phoenix, AZ 85012",
    detailsIntro: "A day filled with love, faith, and family.",
    events: [
      { title: "The Ceremony", when: "Saturday, April 17, 2027", time: "11:00 in the morning", venue: "St. Francis Xavier Parish", room: "Main Sanctuary", addr: "4715 N Central Ave, Phoenix, AZ 85012", maps: "St. Francis Xavier 4715 N Central Ave Phoenix AZ 85012" },
      { title: "The Reception", when: "Saturday, April 17, 2027", time: "1:00 in the afternoon", venue: "The Farm at South Mountain", room: "Garden Room", addr: "6106 S 32nd St, Phoenix, AZ 85042", maps: "The Farm at South Mountain 6106 S 32nd St Phoenix AZ 85042" },
    ],
    verse: "For this child I prayed, and the Lord has granted me what I asked of Him.",
    cite: "1 Samuel 1:27",
    rsvpBy: "Sunday, March 28, 2027",
    thanks: "Thank you for celebrating this blessed day with us",
    sign: "Sofia & Mateo",
    musicScale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    musicWave: "sine",
    musicTempo: 780,
    decor: `
      <div class="deco hydrangea" data-art="hydrangea" style="left:-28px;top:-18px"></div>
      <div class="deco hydrangea" data-art="hydrangea" style="right:-28px;bottom:80px;transform:scaleX(-1)"></div>`,
  },
  {
    slug: "baby-shower",
    theme: "baby-shower",
    fonts: "family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Nunito+Sans:wght@400;500;600;700&display=swap",
    title: "Whitaker Baby Shower",
    ogTitle: "Whitaker Baby Shower · Petal & Seal",
    ogDesc: "A sage-and-cream minimalist baby shower invitation with a quiet envelope opening.",
    lead: "Please join us",
    coverTitle: "A little one is on the way",
    coverSub: "Baby shower",
    seal: "leaf",
    letter: "hello",
    hosts: "Claire & James Whitaker",
    formal: "With quiet joy, we invite you to honor",
    name: "Claire Whitaker",
    kicker: "Baby Shower",
    dateLine: "Sunday, May 9, 2027",
    art: "sageSprig",
    startISO: "2027-05-09T21:00:00.000Z",
    endISO: "2027-05-10T00:00:00.000Z",
    calendarTitle: "Whitaker Baby Shower",
    calendarDetails: "Afternoon gathering at 2:00 PM. Demo invitation from Petal & Seal.",
    location: "The Scott Resort, 4925 N Scottsdale Rd, Scottsdale, AZ 85251",
    detailsIntro: "An unhurried afternoon of tea, cake, and well wishes.",
    events: [
      { title: "The Gathering", when: "Sunday, May 9, 2027", time: "2:00 in the afternoon", venue: "The Scott Resort", room: "Olive Courtyard", addr: "4925 N Scottsdale Rd, Scottsdale, AZ 85251", maps: "The Scott Resort 4925 N Scottsdale Rd Scottsdale AZ 85251" },
    ],
    verse: "Every good gift arrives softly, and stays.",
    cite: "With love, the Whitakers",
    rsvpBy: "Sunday, April 25, 2027",
    thanks: "Thank you for welcoming this little one with us",
    sign: "Claire & James",
    musicScale: [220.0, 246.94, 277.18, 329.63, 369.99, 440.0],
    musicWave: "triangle",
    musicTempo: 900,
    decor: `<div class="deco" data-art="sageSprig" style="right:-10px;top:40px;width:90px;opacity:.7"></div>`,
  },
  {
    slug: "first-birthday",
    theme: "birthday",
    fonts: "family=Fredoka:wght@400;500;600&family=Nunito:wght@400;600;700&display=swap",
    title: "Milo Turns One",
    ogTitle: "Milo Turns One · Petal & Seal",
    ogDesc: "A playful pastel first-birthday invitation with balloons and a sunny wax seal.",
    lead: "You're invited!",
    coverTitle: "Milo turns ONE",
    coverSub: "Cake, giggles, balloons",
    seal: "star",
    letter: "Milo",
    hosts: "Hannah & Leo Harper",
    formal: "Come celebrate with",
    name: "Milo James Harper",
    kicker: "First Birthday",
    dateLine: "Saturday, June 12, 2027",
    art: "balloons",
    startISO: "2027-06-12T22:00:00.000Z",
    endISO: "2027-06-13T01:00:00.000Z",
    calendarTitle: "Milo's First Birthday",
    calendarDetails: "Party starts at 3:00 PM. Demo invitation from Petal & Seal.",
    location: "Encanto Park Clubhouse, 2605 N 15th Ave, Phoenix, AZ 85007",
    detailsIntro: "Balloons up, cake ready, and one very happy birthday kid.",
    events: [
      { title: "The Party", when: "Saturday, June 12, 2027", time: "3:00 in the afternoon", venue: "Encanto Park Clubhouse", room: "Lakeside Lawn", addr: "2605 N 15th Ave, Phoenix, AZ 85007", maps: "Encanto Park 2605 N 15th Ave Phoenix AZ 85007" },
    ],
    verse: "One year of giggles, and the best is still ahead.",
    cite: "The Harper family",
    rsvpBy: "Saturday, May 29, 2027",
    thanks: "Thank you for making Milo's first birthday sparkle",
    sign: "Hannah & Leo",
    musicScale: [329.63, 392.0, 440.0, 493.88, 523.25, 587.33],
    musicWave: "triangle",
    musicTempo: 520,
    decor: `
      <div class="deco balloon" data-art="balloons" style="left:-8px;top:24px;width:70px"></div>
      <div class="deco balloon" data-art="balloons" style="right:-12px;top:80px;width:64px"></div>`,
  },
  {
    slug: "wedding",
    theme: "wedding",
    fonts: "family=Cinzel+Decorative:wght@400;700&family=Great+Vibes&family=Josefin+Sans:wght@300;400;500;600&display=swap",
    title: "Amelia & Julian",
    ogTitle: "Amelia & Julian · Petal & Seal",
    ogDesc: "A black-and-gold art-deco wedding invitation with a gilded seal and geometric frames.",
    lead: "Together with their families",
    coverTitle: "Amelia & Julian",
    coverSub: "Request the honor of your presence",
    seal: "deco",
    letter: "A · J",
    hosts: "Hart & Crowe",
    formal: "The wedding of",
    name: "Amelia Hart & Julian Crowe",
    kicker: "Black Tie Celebration",
    dateLine: "Saturday, October 16, 2027",
    art: "decoFan",
    startISO: "2027-10-16T23:30:00.000Z",
    endISO: "2027-10-17T05:00:00.000Z",
    calendarTitle: "Hart & Crowe Wedding",
    calendarDetails: "Ceremony at 4:30 PM, reception to follow. Demo invitation from Petal & Seal.",
    location: "The Phoenician, 6000 E Camelback Rd, Scottsdale, AZ 85251",
    detailsIntro: "An evening of vows, champagne, and gold light.",
    events: [
      { title: "The Ceremony", when: "Saturday, October 16, 2027", time: "Half past four", venue: "The Phoenician", room: "Camelback Lawn", addr: "6000 E Camelback Rd, Scottsdale, AZ 85251", maps: "The Phoenician 6000 E Camelback Rd Scottsdale AZ 85251" },
      { title: "The Reception", when: "Saturday, October 16, 2027", time: "Six in the evening", venue: "The Phoenician", room: "Grand Ballroom", addr: "6000 E Camelback Rd, Scottsdale, AZ 85251", maps: "The Phoenician 6000 E Camelback Rd Scottsdale AZ 85251" },
    ],
    verse: "Two lives, one promise, written in gold.",
    cite: "October sixteenth",
    rsvpBy: "Saturday, September 18, 2027",
    thanks: "Thank you for witnessing our beginning",
    sign: "Amelia & Julian",
    musicScale: [196.0, 233.08, 261.63, 311.13, 349.23, 392.0],
    musicWave: "sine",
    musicTempo: 840,
    decor: `<div class="deco deco-fan" data-art="decoFan" style="left:50%;top:18px;width:180px;margin-left:-90px"></div>`,
  },
  {
    slug: "bridal-shower",
    theme: "bridal",
    fonts: "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&family=Italiana&display=swap",
    title: "Nora's Bridal Shower",
    ogTitle: "Nora's Bridal Shower · Petal & Seal",
    ogDesc: "A garden bridal shower invitation in blush and greenery with watercolor-style florals.",
    lead: "Join us for a garden brunch",
    coverTitle: "Nora's Shower",
    coverSub: "Blush, bloom, and brunch",
    seal: "rose",
    letter: "Nora",
    hosts: "Hosted by Elise & Mara",
    formal: "Please join us to celebrate",
    name: "Nora Ellison",
    kicker: "Bridal Shower",
    dateLine: "Sunday, August 8, 2027",
    art: "roseGarden",
    startISO: "2027-08-08T18:30:00.000Z",
    endISO: "2027-08-08T21:30:00.000Z",
    calendarTitle: "Nora Ellison Bridal Shower",
    calendarDetails: "Garden brunch at 11:30 AM. Demo invitation from Petal & Seal.",
    location: "Desert Botanical Garden, 1201 N Galvin Pkwy, Phoenix, AZ 85008",
    detailsIntro: "A late-morning garden table with flowers, fruit, and well wishes.",
    events: [
      { title: "The Brunch", when: "Sunday, August 8, 2027", time: "Half past eleven", venue: "Desert Botanical Garden", room: "Berlin Agave Terrace", addr: "1201 N Galvin Pkwy, Phoenix, AZ 85008", maps: "Desert Botanical Garden 1201 N Galvin Pkwy Phoenix AZ 85008" },
    ],
    verse: "Love grows best in good company.",
    cite: "For Nora, with love",
    rsvpBy: "Sunday, July 25, 2027",
    thanks: "Thank you for showering Nora with love",
    sign: "Elise & Mara",
    musicScale: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88],
    musicWave: "sine",
    musicTempo: 760,
    decor: `
      <div class="deco garden" data-art="roseGarden" style="left:-24px;top:10px"></div>
      <div class="deco garden" data-art="roseGarden" style="right:-24px;bottom:90px;transform:scaleX(-1)"></div>`,
  },
  {
    slug: "quinceanera",
    theme: "quince",
    fonts: "family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Pinyon+Script&display=swap",
    title: "Isabella's Quinceañera",
    ogTitle: "Isabella's Quinceañera · Petal & Seal",
    ogDesc: "A rose-gold quinceañera invitation with a tiara motif and blush envelope.",
    lead: "Mis Quince Años",
    coverTitle: "Isabella",
    coverSub: "Please join our celebration",
    seal: "tiara",
    letter: "XV",
    hosts: "Lucia & Rafael Vega",
    formal: "With pride and joy, we invite you to honor",
    name: "Isabella Marisol Vega",
    kicker: "Quinceañera",
    dateLine: "Saturday, September 18, 2027",
    art: "tiara",
    startISO: "2027-09-19T01:00:00.000Z",
    endISO: "2027-09-19T06:00:00.000Z",
    calendarTitle: "Isabella Marisol Vega Quinceañera",
    calendarDetails: "Celebration begins at 6:00 PM. Demo invitation from Petal & Seal.",
    location: "Arizona Grand Resort, 8000 S Arizona Grand Pkwy, Phoenix, AZ 85044",
    detailsIntro: "An evening of family, music, and a young woman stepping forward.",
    events: [
      { title: "The Mass", when: "Saturday, September 18, 2027", time: "4:00 in the afternoon", venue: "St. Catherine of Siena", room: "Main Church", addr: "6401 S Central Ave, Phoenix, AZ 85042", maps: "St. Catherine of Siena 6401 S Central Ave Phoenix AZ 85042" },
      { title: "The Reception", when: "Saturday, September 18, 2027", time: "6:00 in the evening", venue: "Arizona Grand Resort", room: "Grand Ballroom", addr: "8000 S Arizona Grand Pkwy, Phoenix, AZ 85044", maps: "Arizona Grand Resort 8000 S Arizona Grand Pkwy Phoenix AZ 85044" },
    ],
    verse: "Today she walks into the light of her own story.",
    cite: "The Vega family",
    rsvpBy: "Saturday, August 28, 2027",
    thanks: "Thank you for celebrating Isabella with us",
    sign: "Lucia & Rafael",
    musicScale: [277.18, 311.13, 349.23, 415.3, 466.16, 554.37],
    musicWave: "triangle",
    musicTempo: 700,
    decor: `<div class="deco tiara" data-art="tiara" style="left:50%;top:16px;width:88px;margin-left:-44px"></div>`,
  },
];

function eventBlocks(inv) {
  return inv.events.map((ev) => `
        <div class="block">
          <div class="block-title">${ev.title}</div>
          <dl>
            <div class="info-row"><dt>When</dt><dd>${ev.when}<small>${ev.time}</small></dd></div>
            <div class="info-row"><dt>Where</dt><dd>${ev.venue}<small>${ev.room}</small></dd></div>
            <div class="info-row"><dt>Address</dt><dd>${ev.addr}</dd></div>
          </dl>
          <div class="btn-row">
            <a class="btn" data-maps="${ev.maps}" data-maps-kind="google" target="_blank" rel="noopener">Google Maps</a>
            <a class="btn ghost" data-maps="${ev.maps}" data-maps-kind="apple" target="_blank" rel="noopener">Apple Maps</a>
          </div>
        </div>`).join("");
}

function page(inv) {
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
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${inv.title}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta name="description" content="${inv.ogDesc}">
  <meta property="og:title" content="${inv.ogTitle}">
  <meta property="og:description" content="${inv.ogDesc}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="/og/${inv.slug}.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${inv.ogTitle}">
  <meta name="twitter:image" content="/og/${inv.slug}.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?${inv.fonts}" rel="stylesheet">
  <link rel="stylesheet" href="/css/invite.css">
  <link rel="stylesheet" href="/css/${inv.theme}.css">
</head>
<body class="locked theme-${inv.theme}">
  <button class="music-btn" id="musicBtn" type="button" aria-label="Mute music" aria-pressed="false"></button>
  <div class="phone">
    <section id="cover" aria-label="Invitation envelope">
      ${inv.decor}
      <p class="lead">${inv.lead}</p>
      <h1 class="cover-title">${inv.coverTitle}</h1>
      <p class="cover-sub">${inv.coverSub}</p>
      <div class="envelope-wrap" id="envelope" role="button" tabindex="0" aria-label="Open the invitation">
        <div class="envelope">
          <div class="letter">${inv.letter}</div>
          <div class="env-pocket"></div>
          <div class="flap"></div>
          <div class="seal">
            <span class="seal-half left"></span>
            <span class="seal-half right"></span>
            <span class="seal-mark" data-seal="${inv.seal}"></span>
          </div>
        </div>
      </div>
      <div class="open-hint"><span>Click here to open</span><span class="arrow" aria-hidden="true"></span></div>
    </section>

    <div class="content">
      <p class="demo-banner">Demo invitation · sample details</p>
      <section id="invite">
        <div class="card">
          <p class="formal">${inv.formal}<span class="parents">${inv.hosts}</span></p>
          <h2 class="script invite-name">${inv.name}</h2>
          <p class="event-kicker">${inv.kicker}</p>
          <p class="date-line">${inv.dateLine}</p>
          <div class="art-frame" data-art="${inv.art}" role="img" aria-label="Illustrated invitation art"></div>
          <p class="formal">Kindly scroll for details, maps, and RSVP.</p>
        </div>
      </section>

      <section id="details">
        <div class="card">
          <div class="script heading-script">Celebration</div>
          <div class="heading-serif">DETAILS</div>
          <p class="sub">${inv.detailsIntro}</p>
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
          <p class="verse">“${inv.verse}”</p>
          <p class="cite">${inv.cite}</p>
        </div>
      </section>

      <section id="rsvp">
        <div class="rsvp-head">
          <div class="heading-serif">RSVP</div>
          <p class="by">The favor of a reply is requested by ${inv.rsvpBy}</p>
        </div>
        <form class="rsvp" id="rsvpForm" novalidate>
          <div class="field" id="f-name">
            <label for="guestName">Full name</label>
            <input type="text" id="guestName" name="name" autocomplete="name" placeholder="Your full name">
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
          <div class="guest-grid">
            <div class="field">
              <label for="adults">Adults</label>
              <select id="adults" name="adults">
                <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option>
              </select>
            </div>
            <div class="field">
              <label for="kids">Kids</label>
              <select id="kids" name="kids">
                <option>0</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="note">Note</label>
            <textarea id="note" name="note" placeholder="A kind word for the hosts"></textarea>
          </div>
          <button type="submit" class="btn">Send RSVP</button>
          <p class="proto">Demo only — this confirmation stores nothing.</p>
        </form>
        <div class="thanks" id="thanks" role="status" aria-live="polite">
          <div class="script">Thank you</div>
          <p id="thanksText"></p>
        </div>
      </section>

      <section id="thank">
        <div class="thank-script script">Thank you</div>
        <p class="thank-sub">${inv.thanks}</p>
        <p class="sign">${inv.sign}</p>
        <a class="back-shop" href="/">Back to the collection</a>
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
</html>
`;
}

for (const inv of invites) {
  const dir = join(root, inv.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page(inv));
}

writeFileSync(join(root, "scripts", "invites.json"), JSON.stringify(invites.map(({ slug, title, ogTitle, ogDesc, theme, dateLine, name }) => ({ slug, title, ogTitle, ogDesc, theme, dateLine, name })), null, 2));
console.log("Wrote", invites.length, "invitations");
