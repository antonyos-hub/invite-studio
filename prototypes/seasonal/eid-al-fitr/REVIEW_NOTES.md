# Design & Review Notes — Eid al-Fitr Website Invitation (`eid-al-fitr`)

> **IMPORTANT:** All non-English (Arabic) strings below are **DRAFT SAMPLE COPY** and **require native Arabic speaker review** before any buyer delivery or public listing. Every Arabic string in `index.html` is also marked with an inline `<!-- NATIVE-REVIEW -->` comment.

---

## 1. Design Rationale & Distinction from Existing Shop Demos

- **Concept ("Morning of Shawwal"):** Celebrates the sunlit morning joy of Eid al-Fitr after Ramadan — warm sunlit alabaster cotton paper (`#FDFBF6` / `#F7F1E5`), pistachio-sage celadon (`#1D3B2F` / `#295040` / `#E6F0EB`), Damascus rose-terracotta (`#A5503E` / `#BE6450`), and champagne gold foil (`#B38634` / `#EBD190`).
- **Opening Animation ("Silk Ribbon Unfastening & Blooming Andalusian Rosette"):**
  - The closed keepsake cover is wrapped horizontally in a deep pistachio-sage silk ribbon trimmed with champagne gold, pinned at center by a hand-drawn SVG 12-petal Andalusian star-rosette (*Shamsa*) medallion reading `عِيد مُبَارَك / Eid Mubarak`.
  - Tapping the rosette or **"Untie the Ribbon · افتح الدعوة"** rotates and blooms the rosette while the two silk ribbon bands unfasten and glide off left and right, unveiling the 4-card keepsake booklet beneath.
  - Fully respects `prefers-reduced-motion: reduce`.
- **Clearly Distinct From Every Other Shop Demo:**
  - **Existing live `eid` demo (`invites/eid.json`):** Dark forest-black (`#101814`) + gold pointed wax-seal envelope, English-only, evening gathering ("Eid with the Rahmans"). Our new `eid-al-fitr` prototype is bright sunlit alabaster + sage/rose morning garden brunch, silk-ribbon & Andalusian rosette opening, full EN/AR bilingual + RTL toggle, and a 4-card interactive keepsake booklet.
  - **Our `ramadan-iftar` prototype:** Midnight indigo twilight + Fanous lantern ignition + vertical editorial scroll with floating bottom pill. `eid-al-fitr` contrasts it completely with a sunlit morning palette, silk-ribbon opening, and horizontal 4-card stepper (`01 Greeting · 02 Brunch · 03 Garden · 04 RSVP`).
  - **`arabic-muslim-wedding` & `nikkah`:** Emerald Mashrabiya doors and burgundy belly-band folio respectively.

---

## 2. Cultural & Religious Sensitivity Notes

1. **Bismillah Placement (`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ`):** Respectfully placed at the top of Card 01 inside the opened keepsake booklet with generous whitespace — never on the closed tap target or footers.
2. **Authentic Sunnah Eid Greeting:** Features `تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ` (*"May Allah accept [our fasting and good deeds] from us and from you"*) in a dedicated rose-and-gold cartouche — the traditional Eid greeting exchanged by the Companions.
3. **Authentic Eid al-Fitr Celebration Details:** Includes post-Eid-prayer timing (`10:30 AM`), Arabic coffee & pistachio/date *ma'amoul*, festive brunch & baklava, **Eidiya envelopes & children's henna corner** (with a thoughtful RSVP helper note *"So we prepare enough Eidiya envelopes for every child!"*), and festive Eid attire guidance.
4. **Numerals & RTL Handling:** Pure Arabic mode (`العربية`) sets `dir="rtl"` and `lang="ar"`, converts the live countdown to Eastern Arabic-Indic numerals (`٠١٢٣٤٥٦٧٨٩`), and wraps step counters (`01 / 04`) and ZIP codes in `dir="ltr"` so numbers never reverse in RTL.
5. **Sample Data Only:** All names (*The Nassar Family*), dates (*Tuesday, March 9, 2027 · 1 Shawwal 1448 AH*), venues, and addresses are fictional sample data.

---

## 3. Customization Fields (Buyer Intake)

- **Language Mode Default:** `dual` (EN / عربي), `en`, or `ar`
- **Host Family Name (EN & AR):** e.g., *The Nassar Family* / *عائلة نصّار*
- **Event Type & Greeting:** Eid al-Fitr Brunch, Eid Dinner, Eid Open House, or Eid al-Adha (reusable for May 16, 2027 peak!)
- **Gregorian & Hijri Dates + Start/End Times:** Drives display lines, live countdown target ISO, and `.ics` calendar export
- **4 Festivity Schedule Items:** Customizable times, titles, and descriptions (EN & AR)
- **Venue Name, Address, Google Maps URL, Dress Code & Parking Notes**
- **RSVP Deadline & Optional Eidiya/Children Count Helper**

---

## 4. Fonts Used (100% Free OFL, Self-Hosted in `assets/fonts/`)

All 34 `.woff2` files are self-hosted locally in `assets/fonts/` via `fonts.css` (zero external CDN calls; 100% offline-capable):
- **Aref Ruqaa** (400, 700) — SIL OFL — Calligraphic Arabic display headings
- **Amiri** (400, 400 italic, 700) — SIL OFL — Classical Naskh for Bismillah, Taqabbal Allahu minna wa minkum, and formal Arabic copy
- **Noto Naskh Arabic** (400, 500, 600, 700) — SIL OFL — Clean Arabic UI controls & body text
- **Cormorant Garamond** (400, 400 italic, 500, 500 italic, 600) — SIL OFL — Editorial Latin display & body serif
- **Cinzel** (400, 500, 600) — SIL OFL — Engraved Latin small-caps metadata & buttons

---

## 5. Complete List of Arabic Strings Requiring Native-Speaker Review

| # | Context | Arabic String (NEEDS NATIVE REVIEW) | Intended English Meaning |
|---|---|---|---|
| 1 | Language toggle | `EN / عربي` | Dual English / Arabic |
| 2 | Language toggle | `العربية` | Arabic |
| 3 | Cover kicker | `دعوة احتفال عيد الفطر المبارك · ١٤٤٨ هـ` | Eid al-Fitr Celebration Invitation · 1448 AH |
| 4 | Rosette / Hero title | `عِيد مُبَارَك` | Eid Mubarak |
| 5 | Host family | `عائلة نصّار` / `بضيافة عائلة نصّار` | The Nassar Family / Hosted by the Nassar Family |
| 6 | Cover date | `الثلاثاء ١ شوّال ١٤٤٨ هـ · فطور وغداء العيد` | Tuesday 1 Shawwal 1448 AH · Eid Brunch |
| 7 | Open button | `افتح الدعوة` | Open Invitation |
| 8 | Cover footer | `بارادايس فالي، أريزونا · ١ شوّال ١٤٤٨ هـ` | Paradise Valley, AZ · 1 Shawwal 1448 AH |
| 9 | Header brand & cover btn | `عيد عائلة نصّار` / `الغلاف` | Nassar Family Eid / Cover |
| 10 | Stepper tabs | `التهنئة / الاحتفال / المكان / الحضور` | Greeting / Brunch / Garden / RSVP |
| 11 | Bismillah | `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ` | In the Name of Allah, the Most Gracious, the Most Merciful |
| 12 | Greeting lead | `كل عام وأنتم بخير! تتشرف عائلة نصّار بدعوتكم لمشاركتنا فرحة عيد الفطر المبارك على مائدة فطور وغداء العيد` | Wishing you well every year! The Nassar Family is honored to invite you to share the joy of Eid al-Fitr at our Eid brunch |
| 13 | Date & time line | `الثلاثاء ١ شوّال ١٤٤٨ هـ · الموافق ٩ مارس ٢٠٢٧ · ١٠:٣٠ صباحاً` | Tuesday 1 Shawwal 1448 AH · March 9, 2027 · 10:30 AM |
| 14 | Sunnah Eid greeting | `تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ` | May Allah accept from us and from you |
| 15 | Countdown heading & units | `العد التنازلي لصباح العيد` · `يوم / ساعة / دقيقة / ثانية` | Countdown to Eid Morning · Days / Hours / Mins / Secs |
| 16 | Card 02 heading | `بهجة صباح شوّال / برنامج احتفال العيد` | Morning of Shawwal / Eid Celebration Program |
| 17 | Festivity 1 | `١٠:٣٠ صباحاً · بعد صلاة العيد · القهوة العربية ومعمول العيد` + description | 10:30 AM · Following Eid Prayer · Arabic Coffee & Ma'amoul |
| 18 | Festivity 2 | `١١:١٥ صباحاً · مائدة فطور وغداء العيد` + description | 11:15 AM · Festive Eid Garden Brunch |
| 19 | Festivity 3 | `١٢:٣٠ ظهراً · لفرحة الأطفال · توزيع العيدية وركن الحناء والأطفال` + description | 12:30 PM · Eidiya Envelopes & Henna Corner |
| 20 | Festivity 4 | `١:٣٠ ظهراً · صور تذكارية للعائلة والأحبة` + description | 1:30 PM · Jasmine Pergola Family Portraits |
| 21 | Card 03 venue | `المكان والتفاصيل / حديقة الاحتفال / جناح حديقة الياسمين` + address | Venue & Details / The Jasmine Courtyard Pavilion |
| 22 | Action buttons | `الاتجاهات على الخريطة / إضافة للتقويم` | Open Google Maps / Add to Calendar |
| 23 | Attire & parking chips | `ملابس العيد / المواقف والحديقة` + descriptions | Festive Attire / Parking & Garden |
| 24 | RSVP badge & title | `نموذج تجريبي لتأكيد الحضور / تأكيد الحضور` | Sample Interactive RSVP / Kindly Reply |
| 25 | RSVP labels & choices | `الاسم الكامل أو اسم العائلة / البريد الإلكتروني أو الهاتف / هل ستشاركوننا فرحة العيد؟ / يسعدنا المشاركة / عيد مبارك من بعيد / الكبار / الأطفال / لنجهّز أظرف العيدية لكل طفل بكل محبة! / ملاحظات غذائية أو حساسية / تهنئة عيد مبارك للعائلة` | Form labels, choices & Eidiya helper note |
| 26 | RSVP submit & demo note | `تأكيد الرد التجريبي / نسخة عرض تجريبية فقط — لا يتم إرسال البيانات إلى أي خادم.` | Confirm Sample RSVP / Demo preview only notice |
| 27 | RSVP confirmed | `عيد مبارك · تم تسجيل ردكم / حفظ في التقويم / تعديل الرد` | Eid Mubarak · Response recorded / Save to Calendar / Edit Response |
| 28 | Stepper nav & footer | `السابق / التالي` · `سيلد آند سويت · نموذج دعوة عيد الفطر المبارك (أسماء وتواريخ تجريبية)` | Previous / Next · Sample prototype footer |

---

## 6. Suggested Etsy Listing Title & Tags (from Seasonal Calendar Research)

Per `/workspace/invite-research/seasonal-calendar/2026-12-24-seasonal-calendar.md`, *"eid invitation"* jumps to **5,400 searches/mo in March** (plus a second **1,000/mo peak in May** for Eid al-Adha), while *"eid party invitation"* hits **1,300/mo**, and almost no done-for-you interactive Eid website invitations exist on Etsy.

- **Suggested Title (≤140 chars):**
  `Animated Eid Mubarak Website Invitation, Bilingual Arabic English Eid al-Fitr Brunch Evite with RSVP, Silk Ribbon Reveal, Done For You`
- **Suggested 13 Etsy Tags (≤20 chars each):**
  1. `eid invitation`
  2. `eid party invitation`
  3. `eid mubarak invite`
  4. `eid al fitr invite`
  5. `eid website invite`
  6. `animated eid card`
  7. `arabic eid invite`
  8. `eid brunch evite`
  9. `digital eid rsvp`
  10. `bilingual eid card`
  11. `eid al adha invite`
  12. `muslim party invite`
  13. `done for you evite`

---

## 7. Verification Summary

- Verified via Playwright headless Chrome (`390x844 @3x` iPhone & `1440x900 @2x` desktop):
  - **0 console errors, 0 page errors**
  - **0 horizontal overflow** across closed, opened dual, and pure Arabic RTL (`dir="rtl"`) states
  - Full opening-to-RSVP mobile screen recording saved at `shots/flow.mp4`
  - Contact sheet saved at `shots/contact.jpg` (and `contact.jpg`)

## 8. Critique pass (Dec 24, 2026)

Strict 9.9/10 review pass on the finished demo. All changes are in `index.html` (marked `/* Critique pass ... */` in CSS where applicable). Draft only; nothing published.

### Labels added
- **Hijri date approximate:** small print under the date plaque reading "Hijri date approximate, subject to moon sighting" / "التاريخ الهجري تقريبي حسب رؤية الهلال" (**NATIVE-REVIEW**). `Placed under the greeting-card date that shows 1 Shawwal 1448 ≈ Mar 9, 2027.`
- **Sample times:** small print "Sample times, customized to your city and date" / "أوقات تجريبية تُخصَّص حسب مدينتكم وتاريخكم" (**NATIVE-REVIEW**). Placed under the Eid day schedule (card 2, brunch / prayer times).

### Issues found and fixed
- **Contrast:** the small hint text at the foot of the closed cover was too faint; its colour was darkened to #4F6259.
- **Wrapping:** the time range in the date line ("10:30 AM – 2:30 PM" / "١٠:٣٠ صباحاً") could break across lines; it is now kept together with a no-wrap span.
- **Placeholders:** form placeholders stayed bilingual in EN-only and AR-only modes. They now change with the EN / AR / dual mode.
- **RSVP validation:** the form had `novalidate` and accepted an empty submit, confirming a reply as "Dear Guest". Now an empty name or contact shows an inline bilingual message (`role="alert"`), highlights the missing fields and moves focus to the first one. The message is **NATIVE-REVIEW** in Arabic: «يُرجى كتابة الاسم والبريد الإلكتروني أو رقم الهاتف ليعرف المضيفون صاحب الرد.»

### New Arabic strings for native review (NATIVE-REVIEW)
1. التاريخ الهجري تقريبي حسب رؤية الهلال
2. أوقات تجريبية تُخصَّص حسب مدينتكم وتاريخكم
3. يُرجى كتابة الاسم والبريد الإلكتروني أو رقم الهاتف ليعرف المضيفون صاحب الرد.

### Re-verification
- 0 console/page errors and 0 horizontal overflow at 390x844 and 1440x900, in dual, EN-only and AR-only (RTL) modes, closed and open.
- `shots/` (01–10), `shots/flow.mp4`, `shots/contact.jpg` and `contact.jpg` regenerated after the fixes.
