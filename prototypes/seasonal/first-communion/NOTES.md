# Design & Review Notes: Primera Comunión / First Communion Website Invitation (`first-communion`)

> **IMPORTANT:** All Spanish strings below are **DRAFT SAMPLE COPY** and **need review by a native Spanish speaker** before any buyer delivery or public listing. Every Spanish string in `index.html` is also marked with an inline `<!-- NATIVE-REVIEW -->` comment.

Draft only. Nothing has been published, ported, posted or purchased.

---

## 1. Design Rationale

- **Concept ("Las puertas de la iglesia", the church doors):** The guest arrives at the front of a parish church and opens its doors to step inside for the Primera Comunión Mass. The page is set on warm limestone paper (#FBF8F1 / #F4EDE0) with a fine stone-course texture. The palette is Marian and liturgical navy (#1E2A52 / #141C38), gold leaf (#D2AE5C / #B08A3C), ruby and wine stained glass (#9B2F45 / #6E2436), and a soft Marian blue (#A9C0E2).
- **Opening ("Abre las puertas · Open the doors"):**
  1. **Closed:** a tall arched stone church façade with a gold-edged rose window at the top, and carved walnut double doors with arched stained-glass lancets (ruby and teal glass with a small gold cross), brass handles and iron strap hinges. Above the arch, clear of its border lines: "Te invitamos a la / You are invited to". Below it: the navy pill button "Abre las puertas · Open the doors" and the date line.
  2. **Opening:** tapping a door or the button swings both doors outward in 3D (CSS `perspective` + `rotateY`, about 76°) and the door edges darken as they turn. Behind them is the candlelit navy interior with "Primera Comunión / First Communion" and "Valentina Sofía" glowing in warm light.
  3. **Reveal:** the façade fades and the invitation appears, starting with an arched stained-glass panel (rose window with a gold cross at the center, flanked by lancets in blue, gold, green and ruby).
  4. "Cerrar / Close" in the top bar returns to the closed church doors.
  - With `prefers-reduced-motion: reduce`, the tap goes straight to the invitation with no door movement.
- **Page flow (single vertical scroll, church-program feel):** Hero in an arched panel with the stained-glass window, invitation text, date band and the John 6:35 verse → navy countdown panel ("Faltan · Para su gran día") → **Sus padrinos** (two arched niche cards: padrino with a rosary icon, madrina with a lily icon) → **La celebración**: a two-stop timeline, first the **Santa Misa** (10:00 a. m., Parroquia de Santa María, map link), then the **Recepción / Fiesta y comida en familia** (1:00 p. m., Salón Jardín Los Olivos, map link), plus add-to-calendar (.ics with both events) → **Detalles** (attire, gifts, keepsakes/recuerdos, with dove, wheat-and-grapes and chalice icons) → **Confirmación** sample RSVP (name, attend/decline, adults and children, which events: Misa y fiesta / Solo la Misa / Solo la fiesta, message or blessing) → thank-you with calendar and edit → closing "Con cariño, Mariana & Andrés Herrera".
- **Motifs, all original hand-built SVG:** church façade and walnut doors, rose windows and lancet stained glass, rosary, lily, dove, wheat and grapes, chalice. No stock or AI imagery.
- **Language toggle:** ES + EN (default, Spanish first with English underneath or beside it), ESPAÑOL, ENGLISH. It is on the cover and in the top bar, and it also switches the RSVP select options and dynamic confirmation/error messages. Both languages are left-to-right.

## 2. How It Differs from Existing Demos

- **Live `first-communion` demo** (checked on https://sealed-and-sweet.apps.grok.bot/first-communion, Dec 24, 2026): ivory linen paper with painted hydrangea sprigs, an ivory envelope addressed "For our guest" with a silver "L" wax seal, opened by "Tap the seal". English only. Sample: Lucía Marie Santos, Sunday, May 2, 2027, one event ("The Gathering", Mass at ten, lunch follows). Bottom tabs Invite / Details / Note / RSVP.
  **Ours:** a stone church façade with swinging walnut doors instead of an envelope and wax seal; navy, gold and stained-glass color instead of ivory and hydrangea; fully bilingual EN/ES with a toggle; a separate Mass section and fiesta/reception section with their own venues and map links; a dedicated padrinos section; RSVP asks which events the guest will attend; single scroll instead of tabs. Different sample family (Valentina Sofía Herrera, Saturday, May 8, 2027).
- **Our `ramadan-iftar`:** midnight indigo dusk with a fanous lantern lighting up, EN/AR with RTL. Ours is daylight limestone and navy with church doors, EN/ES.
- **Our `eid-al-fitr`:** sunlit alabaster with sage and rose, a silk ribbon and Andalusian rosette opening, and a horizontal 4-card booklet. Ours opens vertically through church doors and scrolls as one page.
- **`bilingual-bautizo`** (kit): linen and olive palette with a scallop-shell opening that reveals a pearl. Ours shares the bilingual toggle pattern and font set but has a different palette, opening and sections.

## 3. Cultural & Religious Notes (for review)

1. **Verse:** "Yo soy el pan de vida." / "I am the bread of life.", Juan 6, 35 / John 6:35. The Spanish follows the usual Catholic (e.g., Biblia Latinoamericana / Nácar-Colunga style) citation format "Juan 6, 35". Please confirm the wording matches the translation the target buyers expect.
2. **Wording of the sacrament:** "recibirá por primera vez a Jesús Sacramentado" is a common Latino phrasing. Alternatives: "recibirá por primera vez la Sagrada Eucaristía".
3. **Padrinos:** First Communion padrinos are customary in many Latino families but not universal, and practices vary by country and parish. The section is easy to remove or rename (e.g., padrinos de Primera Comunión).
4. **Imagery:** the cross appears only inside stained glass and icons, never as decoration on buttons. No depiction of people or of the host being received.
5. **Date:** Saturday, May 8, 2027 is a sample spring date. Parishes usually hold First Communion between April and June, often on a Saturday or Sunday. The seasonal calendar notes communion dates vary by parish.
6. **Sample data only:** names (Valentina Sofía Herrera; parents Mariana y Andrés Herrera; padrino Javier Herrera; madrina Lucía Morales), venues and addresses are fictional.

## 4. Customization Fields (Buyer Intake)

- Default language mode: `both`, `es` or `en`
- Child's name (and short name for the top bar), boy/girl wording (see review item)
- Parents' names and invitation text (ES & EN)
- Date, Mass time, reception time; countdown target; RSVP deadline
- Parish name, address, map link; reception venue name, address, map link
- Padrino and madrina names (optional section)
- Details: attire, gifts, recuerdos
- Closing signature
- .ics file includes both the Mass and the fiesta

## 5. Fonts (all SIL Open Font License 1.1, self-hosted in `assets/fonts/`)

- **Cormorant Garamond**: display and body serif
- **Cinzel**: engraved small-caps labels and buttons
- **Italianno**: script accents (names, section titles)
- 8 woff2 files plus `fonts.css`, no external requests. These are the same files as `blue-ocean/bilingual-bautizo`, whose notes confirm they include á é í ó ú ñ ü Á É Í Ó Ú Ñ ¿ ¡ « ».

## 6. Spanish Strings Requiring Native-Speaker Review

| # | Context | Spanish (NEEDS NATIVE REVIEW) | English |
|---|---|---|---|
| 1 | Page title | `Primera Comunión de Valentina` | Valentina's First Communion |
| 2 | Language toggle | `ESPAÑOL` | Spanish |
| 3 | Cover & interior aria-labels | `Invitación` · `Abrir las puertas` · `Idioma` | Invitation · Open the doors · Language |
| 4 | Cover eyebrow (above the arch) | `Te invitamos a la` | You are invited to |
| 5 | Door interior title | `Primera Comunión` | First Communion |
| 6 | Open button | `Abre las puertas` | Open the doors |
| 7 | Cover footer | `Sábado 8 de mayo de 2027 · Phoenix, Arizona` | Saturday, May 8, 2027 · Phoenix, Arizona |
| 8 | Top bar brand | `COMUNIÓN` | Communion |
| 9 | Close button | `Cerrar` | Close |
| 10 | Hero kicker | `Con la bendición de Dios` | With God's blessing |
| 11 | Hero title / "of" | `Primera Comunión` · `de` | First Communion · of |
| 12 | Parents' invitation | `Sus padres, Mariana y Andrés Herrera, tienen el honor de invitarle a acompañar a su hija en el día en que recibirá por primera vez a Jesús Sacramentado.` | Her parents, Mariana and Andrés Herrera, joyfully invite you to join their daughter on the day she receives Jesus in the Eucharist for the first time. |
| 13 | Date band / time | `Sábado` · `Mayo` · `10:00 a. m.` | Saturday · May · 10:00 AM |
| 14 | Verse | `«Yo soy el pan de vida.»` · `Juan 6, 35` | "I am the bread of life." · John 6:35 |
| 15 | Countdown | `Faltan` · `Para su gran día` · `Días` · `Horas` · `Min` · `Seg.` | Counting down · To her special day · Days · Hours · Mins · Secs |
| 16 | Countdown note | `Santa Misa · sábado 8 de mayo de 2027, 10:00 a. m.` | Holy Mass · Saturday, May 8, 2027, 10:00 AM |
| 17 | Padrinos heading | `Con gratitud` · `Sus padrinos` | With gratitude · Her godparents |
| 18 | Padrinos roles | `Padrino` · `Madrina` | Godfather · Godmother |
| 19 | Padrinos note | `Gracias por acompañar a Valentina con su fe, su cariño y su ejemplo.` | Thank you for guiding Valentina with your faith, love and example. |
| 20 | Celebration heading | `El gran día` · `La celebración` | The day · The celebration |
| 21 | Mass card | `Santa Misa` · `Misa de Primera Comunión` | Holy Mass · First Communion Mass |
| 22 | Mass note | `Te pedimos llegar 15 minutos antes para tomar asiento. Después de la Misa habrá fotos de la familia en el atrio.` | Please arrive 15 minutes early to be seated. Family photos will follow Mass in the church courtyard. |
| 23 | Map links | `Cómo llegar` | Map |
| 24 | Reception card | `1:00 p. m.` · `Recepción` · `Fiesta y comida en familia` | 1:00 PM · Reception · Family fiesta & luncheon |
| 25 | Reception note | `Comida, pastel de Primera Comunión, música y baile para celebrar juntos. ¡Los niños son bienvenidos!` | Lunch, the First Communion cake, music and dancing to celebrate together. Children are welcome! |
| 26 | Calendar button | `Agregar al calendario` | Add to calendar |
| 27 | Details | `Para nuestros invitados` · `Detalles` | For our guests · Details |
| 28 | Attire | `Vestimenta` · `Formal de día, en tonos claros o pastel.` | Attire · Daytime formal, in light or pastel tones. |
| 29 | Gifts | `Regalos` · `Tu presencia es nuestro mejor regalo. Si deseas obsequiar algo, una Biblia o un rosario serán muy apreciados.` | Gifts · Your presence is our greatest gift. If you wish to give something, a Bible or a rosary would be treasured. |
| 30 | Keepsakes | `Recuerdos` · `Valentina entregará un pequeño recuerdo a cada invitado al final de la fiesta.` | Keepsakes · Valentina will give each guest a small keepsake at the end of the fiesta. |
| 31 | RSVP badge / title / deadline | `Formulario de muestra` · `Confirmación` · `Por favor confírmanos antes del sábado 24 de abril de 2027` | Sample form · Kindly reply · Please reply by Saturday, April 24, 2027 |
| 32 | RSVP labels | `Nombre completo *` · `¿Nos acompañarás? *` · `Adultos` · `Niños` · `¿A qué eventos asistirás?` · `Un mensaje o bendición para Valentina` | Full name · Will you join us? · Adults · Children · Which events will you attend? · A message or blessing for Valentina |
| 33 | RSVP choices | `Con gusto asistiré` · `No podré asistir` | Joyfully accept · Regretfully decline |
| 34 | Event options | `Misa y fiesta` · `Solo la Misa` · `Solo la fiesta` | Mass & fiesta · Mass only · Fiesta only |
| 35 | Submit / demo note | `Enviar confirmación` · `Demostración: tu respuesta no se guarda ni se envía.` | Send RSVP · Demo: your reply is not saved or sent. |
| 36 | Validation error (JS) | `Por favor escribe tu nombre.` | Please enter your name. |
| 37 | Confirmation (JS) | `¡Gracias!` · `Nos alegra que nos acompañes (2 adultos, 2 niños) · Misa y fiesta` · `Gracias por avisarnos. Te tendremos presente en nuestras oraciones.` | Thank you! · We are delighted you will join us … · Thank you for letting us know. You will be in our prayers. |
| 38 | Confirmation buttons | `Agregar al calendario` · `Editar respuesta` | Add to calendar · Edit reply |
| 39 | Closing / footer | `Con cariño,` · `Invitación de muestra · datos ficticios` | With love, · Sample invitation · fictional details |
| 40 | .ics summaries | `Misa de Primera Comunión de Valentina Sofía Herrera` · `Fiesta de Primera Comunión de Valentina Sofía Herrera` | Mass / Fiesta calendar event titles |
| 41 | Venue names | `Parroquia de Santa María` · `Salón Jardín Los Olivos` | Sample venues |

**Wording points for the reviewer:**
- **Register choice (Dec 24 fix):** the guest is now addressed with warm, informal **tú** throughout: "Te invitamos a la", "Te pedimos llegar…", "Tu presencia… Si deseas…", "Por favor confírmanos…", "¿Nos acompañarás?", "¿A qué eventos asistirás?", "escribe", "nos acompañes", "te tendremos". The one exception is the parents' formal invitation line, which keeps the traditional formal wording: "Sus padres, Mariana y Andrés Herrera, tienen el honor de invitarle a acompañar a su hija…". "Para su gran día" and "Sus padrinos" use *su/sus* for "her" (Valentina), not to address the guest, so they stay. If the shop prefers formal *usted* for Latino families, it is a simple swap back; please confirm.
- **Gender:** "Estás invitado a la" (masculine) was replaced by the gender-neutral "Te invitamos a la", which works for a boy or a girl. For a boy, the parents' line would change "su hija" to "su hijo".
- Countdown seconds label is now "Seg." to match the abbreviated style.

## 7. Suggested Etsy Listing Title & Tags (from the seasonal calendar research)

From `/workspace/invite-research/seasonal-calendar/2026-12-24-seasonal-calendar.md`: list by mid-January. "first communion invitation" averages 6,600 searches/mo and peaks in March (18,100) and April (22,200). The gap noted is a done-for-you bilingual Spanish/English Primera Comunión website.

- **Suggested title:** `Bilingual Primera Comunion Website Invitation, Spanish English First Communion Invite with RSVP, Animated Church Doors Opening, Done For You`
- **Suggested tags (≤20 chars):** `primera comunion` · `first communion` · `communion invite` · `bilingual invitation` · `spanish invitation` · `communion website` · `catholic invitation` · `first communion rsvp` · `animated invitation` · `digital communion` · `padrinos invite` · `religious invitation` · `done for you invite`

## 8. Verification Summary

- Playwright with headless Chrome: iPhone 390×844 @3x and desktop 1440×900.
- 0 console errors. No horizontal overflow in the closed, opened ES+EN, English-only or desktop states.
- Reduced-motion opens straight to the invitation. The .ics download contains both events. Empty-name RSVP validation works. Close returns to the doors.
- `shots/flow.mp4`: 390×844 H.264, 15.9 s, from closed doors through opening, scroll, RSVP and confirmation.
- `shots/contact.jpg` (also `contact.jpg`): mobile contact sheet.
- `shots/02_mobile_mid_open.png` shows the doors opening. `shots/02b_mobile_doors_open_interior.png` was retaken (Dec 24) with the doors fully open on the candlelit interior, so it no longer duplicates `03_mobile_hero.png`. At 3x a screenshot takes a few seconds, so the reveal timers were held for that one capture.
- Cover eyebrow fix (Dec 24): "Te invitamos a la / You are invited to" now sits above the church arch, clear of the arch border lines, checked at 390x844, 360x640, 320x568 and desktop. On screens 380px wide or narrower the open button stacks the Spanish and English on two lines so it no longer breaks mid-phrase.
- Desktop mid-open shot `13_desktop_mid_open.png` retaken with the doors mid-swing.
