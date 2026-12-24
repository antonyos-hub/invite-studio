# Design & Review Notes — Ramadan Iftar Website Invitation (`ramadan-iftar`)

> **IMPORTANT:** All non-English (Arabic) strings below are **DRAFT SAMPLE COPY** and **require native Arabic speaker review** before any buyer delivery or public listing. Every Arabic string in `index.html` is also marked with an inline `<!-- NATIVE-REVIEW -->` comment.

---

## 1. Design Rationale & Distinction from Existing Shop Demos

- **Concept ("Dusk to Maghrib"):** Inspired by the serene moments just before sunset in Ramadan — deep celestial indigo (`#0B1024` / `#121A36`), warm linen parchment (`#FCF8F0` / `#F7EFE0`), burnished lantern brass (`#B8863B` / `#ECCD86`), and sunset apricot (`#C26434` / `#DF8652`).
- **Opening Animation ("Fanous Lantern Ignition & Twilight Veil Rise"):**
  - The cover presents a pointed Moroccan/Andalusian archway over a faint hand-built SVG 8-fold Islamic geometric girih lattice, framing a suspended brass *fanous* (Ramadan lantern) beneath a waxing crescent (*hilal*).
  - Tapping **"Light the Lantern · أضئ الفانوس"** ignites the lantern's inner glass with radiating golden-apricot candlelight rays, then lifts the twilight indigo veil upward like dusk rising into Maghrib to reveal the illuminated invitation parchment.
  - Fully respects `prefers-reduced-motion: reduce` (skips animation and transitions immediately).
- **Clearly Distinct From Existing Demos:**
  - **Live `eid` demo (`invites/eid.json`):** Dark forest-black (`#101814`) pointed wax-seal envelope, English-only, Cinzel/Cormorant/Italianno. Our Ramadan Iftar uses indigo/apricot/parchment, a brass Fanous lantern ignition opening, and full EN/AR bilingual + RTL support.
  - **`arabic-muslim-wedding`:** Deep emerald green double Mashrabiya doors parting left/right.
  - **`nikkah`:** Ivory & burgundy belly-band folio unfolding into 4 top-tabbed pages.
  - **Ramadan Iftar:** Indigo twilight arch + Fanous ignition + vertical editorial scroll with a deep-indigo Maghrib countdown band and a floating bottom quick-jump pill (`Greeting · Evening · Venue · RSVP`).

---

## 2. Cultural & Religious Sensitivity Notes

1. **Bismillah Placement (`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ`):** Placed respectfully at the very top of the opened invitation card with generous whitespace — never on the closed cover tap area or in footers.
2. **Breaking-the-Fast Dua vs. Quranic Verse:** Uses the authentic Sunnah iftar dua from Sunan Abi Dawud (`ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ`) rather than a full Quranic ayah, which is both directly tied to Maghrib/iftar and avoids the sensitivity some families feel about putting Quranic verses on digital links. Buyers can optionally swap or remove it during customization.
3. **Practical Iftar Hospitality Details:** Includes Maghrib Adhan time, dedicated prayer room & wudu note, 100% Zabiha Halal note, family/children welcome note, and an optional **"Staying for Taraweeh after?"** toggle in the RSVP form.
4. **Numerals & RTL Handling:** Switching to `العربية` sets `dir="rtl"` and `lang="ar"` on `<html>`, mirrors header and timeline alignment, converts the live countdown to Eastern Arabic-Indic numerals (`٠١٢٣٤٥٦٧٨٩`), and wraps Western numeric tokens (like US ZIP codes and contact inputs) in `dir="ltr"`.
5. **Sample Data Only:** All names (*The Kareem Family*), dates (*Saturday, February 20, 2027 · 13 Ramadan 1448 AH*), venues, and addresses are fictional sample data.

---

## 3. Customization Fields (Buyer Intake)

- **Language Mode Default:** `dual` (EN / عربي), `en`, or `ar` (all three remain toggleable by guests)
- **Host Family Name (EN & AR):** e.g., *The Kareem Family* / *عائلة كريم*
- **Greeting Headline (EN & AR):** *Ramadan Kareem* / *رَمَضَان كَرِيم* (or *Ramadan Mubarak*)
- **Gregorian Date & Optional Hijri Date:** e.g., *Saturday, February 20, 2027* / *13 Ramadan 1448 AH*
- **Arrival Time & Local Maghrib Time + Timezone:** Drives both display text and live countdown target ISO timestamp
- **Evening Schedule Items:** Arrival, Maghrib Adhan, Maghrib Prayer, Iftar Dinner, Sweets & Optional Taraweeh
- **Venue Name, Address & Google Maps URL**
- **Calendar Event (.ics) Start/End UTC Times & Description**
- **Hospitality Notes:** Prayer space/wudu, Halal/dietary info, kids/family note
- **RSVP Deadline & Optional Fields:** Taraweeh toggle on/off, children count on/off, dietary notes on/off
- **Optional Dua Cartouche:** Keep Sunnah iftar dua, swap for custom greeting, or hide

---

## 4. Fonts Used (100% Free OFL, Self-Hosted in `assets/fonts/`)

All 34 `.woff2` font files are self-hosted locally in `assets/fonts/` via `fonts.css` (zero external CDN requests; works 100% offline):
- **Aref Ruqaa** (400, 700) — SIL Open Font License (OFL) — Calligraphic Arabic display titles
- **Amiri** (400, 400 italic, 700) — SIL OFL — Classical Naskh for Bismillah, iftar dua, and formal Arabic prose
- **Noto Naskh Arabic** (400, 500, 600, 700) — SIL OFL — Clean Arabic UI labels, forms, and body copy
- **Cormorant Garamond** (400, 400 italic, 500, 500 italic, 600) — SIL OFL — Editorial Latin display & body serif
- **Cinzel** (400, 500, 600) — SIL OFL — Engraved Latin small-caps metadata & buttons

---

## 5. Complete List of Arabic Strings Requiring Native-Speaker Review

| # | Context | Arabic String (NEEDS NATIVE REVIEW) | Intended English Meaning |
|---|---|---|---|
| 1 | Language toggle | `EN / عربي` | Dual English / Arabic |
| 2 | Language toggle | `العربية` | Arabic |
| 3 | Cover kicker | `دعوة إفطار رمضاني · ١٤٤٨ هـ` | Ramadan Iftar Invitation · 1448 AH |
| 4 | Cover / Hero title | `رَمَضَان كَرِيم` | Ramadan Kareem |
| 5 | Host family | `عائلة كريم` | The Kareem Family |
| 6 | Open button | `أضئ الفانوس` | Light the Lantern |
| 7 | Cover footer | `السبت ١٣ رمضان ١٤٤٨ هـ · سكوتسديل، أريزونا` | Saturday 13 Ramadan 1448 AH · Scottsdale, AZ |
| 8 | Header brand | `إفطار عائلة كريم` | Kareem Family Iftar |
| 9 | Header close | `إغلاق` | Close |
| 10 | Bismillah | `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ` | In the Name of Allah, the Most Gracious, the Most Merciful |
| 11 | Invitation lead | `بكل محبة وسرور، تتشرف عائلة كريم بدعوتكم لتناول طعام الإفطار ومشاركتنا بركة هذا الشهر الفضيل` | With love and joy, the Kareem Family is honored to invite you to Iftar and to share the blessings of this holy month |
| 12 | Date line | `السبت ١٣ رمضان ١٤٤٨ هـ · الموافق ٢٠ فبراير ٢٠٢٧` | Saturday 13 Ramadan 1448 AH · corresponding to Feb 20, 2027 |
| 13 | Maghrib time line | `أذان المغرب والإفطار الساعة ٦:١٦ مساءً · سكوتسديل، أريزونا` | Maghrib Adhan and Iftar at 6:16 PM · Scottsdale, AZ |
| 14 | Dua label | `دعاء الإفطار` | Dua at Breaking the Fast |
| 15 | Iftar dua | `ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ` | The thirst has gone, the veins are quenched, and the reward is confirmed, if Allah wills |
| 16 | Dua citation | `سنن أبي داود` | Sunan Abi Dawud |
| 17 | Countdown eyebrow | `العد التنازلي لأذان المغرب` | Counting Down to Maghrib Adhan |
| 18 | Countdown title | `حتّى لحظة الإفطار` | Until the Moment of Iftar |
| 19 | Countdown units | `يوم / ساعة / دقيقة / ثانية` | Days / Hours / Minutes / Seconds |
| 20 | Countdown note | `توقيت أذان المغرب في سكوتسديل: الساعة ٦:١٦ مساءً بتوقيت أريزونا` | Scottsdale Maghrib Adhan time: 6:16 PM Arizona time |
| 21 | Schedule eyebrow/title | `برنامج الأمسية / أمسية الإفطار` | Evening Schedule / Iftar Evening |
| 22 | Timeline item 1 | `٥:٤٥ مساءً · الاستقبال والترحيب في الفناء` | 5:45 PM · Arrival & Welcome in the Courtyard |
| 23 | Timeline desc 1 | `استقبال الضيوف قبيل الغروب مع تجهيز مشروبات التمر الهندي والجلاب لإفطار مبارك.` | Welcoming guests before sunset with tamarind & jallab ready for a blessed iftar |
| 24 | Timeline item 2 | `٦:١٦ مساءً · أذان المغرب · الإفطار على التمر واللبن والشوربة` | 6:16 PM · Maghrib Adhan · Breaking fast with dates, laban & soup |
| 25 | Timeline desc 2 | `تمر مجدول، ماء بارد، لبن، وشوربة عدس منزلية دافئة عند أذان المغرب.` | Medjool dates, chilled water, laban, and warm homemade lentil soup at Maghrib |
| 26 | Timeline item 3 | `٦:٣٠ مساءً · صلاة المغرب جماعة` | 6:30 PM · Congregational Maghrib Prayer |
| 27 | Timeline desc 3 | `تم تجهيز مصلى هادئ وسجادات صلاة ومكان للوضوء للضيوف الكرام.` | Quiet prayer area, prayer rugs, and wudu facilities prepared for honored guests |
| 28 | Timeline item 4 | `٦:٥٥ مساءً · مائدة عشاء الإفطار` | 6:55 PM · Family Iftar Dinner Table |
| 29 | Timeline desc 4 | `مائدة عشاء رمضانية متنوعة حلال بالكامل مع خيارات نباتية محضّرة بعناية.` | Diverse Ramadan dinner table, 100% halal with thoughtful vegetarian options |
| 30 | Timeline item 5 | `٨:٣٠ مساءً · اختياري · القطايف والشاي بالنعناع وصلاة التراويح` | 8:30 PM · Optional · Qatayef, Mint Tea & Taraweeh Prayer |
| 31 | Timeline desc 5 | `حلويات القطايف والقهوة العربية والشاي بالنعناع، تليها صلاة التراويح لمن يرغب الساعة ٩:٠٠ مساءً.` | Qatayef sweets, Arabic coffee, and mint tea, followed by optional Taraweeh at 9:00 PM |
| 32 | Venue heading | `المكان وحسن الضيافة / مكان الضيافة` | Location & Hospitality / Where We Gather |
| 33 | Venue name & addr | `فناء منزل عائلة كريم · ٧٨٤٠ شرق طريق كاميلباك، سكوتسديل، أريزونا 85251` | Kareem Residence Courtyard · 7840 E Camelback Rd, Scottsdale, AZ 85251 |
| 34 | Action buttons | `خريطة الموقع / إضافة للتقويم` | Open Directions / Add to Calendar |
| 35 | Hospitality cards | `المصلّى / المائدة / العائلة والأطفال` + descriptions | Prayer Space / Halal Menu / Family Friendly |
| 36 | RSVP badge & title | `نموذج تجريبي لتأكيد الحضور / تأكيد الحضور` | Sample Interactive RSVP / Kindly Reply |
| 37 | RSVP labels | `الاسم الكامل / البريد الإلكتروني أو الهاتف / هل ستشرفوننا على مائدة الإفطار؟ / الكبار / الأطفال / هل ستبقون لصلاة التراويح؟ / ملاحظات غذائية أو حساسية / دعاء رمضاني أو رسالة للعائلة` | Form field labels |
| 38 | RSVP choices | `يسعدنا الحضور / نعتذر مع أطيب الأمنيات / نعم، سنشارك / الإفطار والحلويات فقط` | Attendance & Taraweeh choices |
| 39 | RSVP submit & demo note | `تأكيد الرد التجريبي / نسخة عرض تجريبية فقط — لا يتم إرسال البيانات إلى أي خادم.` | Confirm Sample RSVP / Demo preview only notice |
| 40 | RSVP confirmed | `رمضان كريم · تم استلام ردكم / حفظ في التقويم / تعديل الرد` | Ramadan Kareem · Response received / Save to Calendar / Edit Response |
| 41 | Bottom nav | `الدعوة / الأمسية / المكان / الحضور` | Greeting / Evening / Venue / RSVP |
| 42 | Footer | `سيلد آند سويت · نموذج دعوة إفطار رمضاني (أسماء وتواريخ تجريبية)` | Sealed & Sweet · Ramadan Iftar prototype (sample names & dates) |

---

## 6. Suggested Etsy Listing Title & Tags (from Seasonal Calendar Research)

Per `/workspace/invite-research/seasonal-calendar/2026-12-24-seasonal-calendar.md`, *"iftar invitation"* spikes to **8,100 searches/mo in Feb & Mar**, and very few interactive website invitations exist on Etsy (nearly all competitors are $2–$7 static Canva cards).

- **Suggested Title (≤140 chars):**
  `Animated Ramadan Iftar Website Invitation, Bilingual Arabic English Digital Invite with RSVP, Lantern Opening, Done For You Mobile Evite`
- **Suggested 13 Etsy Tags (≤20 chars each):**
  1. `iftar invitation`
  2. `ramadan invitation`
  3. `ramadan website`
  4. `animated iftar`
  5. `arabic iftar invite`
  6. `digital iftar card`
  7. `ramadan dinner rsvp`
  8. `islamic evite`
  9. `bilingual ramadan`
  10. `ramadan kareem`
  11. `mobile iftar invite`
  12. `lantern invitation`
  13. `done for you invite`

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
- **Hijri date approximate:** small print under the date plaque reading "Hijri date approximate, subject to moon sighting" / "التاريخ الهجري تقريبي حسب رؤية الهلال" (**NATIVE-REVIEW**). `Placed under the hero date plaque that shows 13 Ramadan 1448 = Feb 20, 2027.`
- **Sample times:** small print "Sample times, customized to your city and date" / "أوقات تجريبية تُخصَّص حسب مدينتكم وتاريخكم" (**NATIVE-REVIEW**). Placed under the evening timeline (Maghrib/iftar times, on dark) and under the Taraweeh schedule.

### Issues found and fixed
- **Bottom nav covering content:** the fixed quick-jump pill (Greeting / Evening / Venue / RSVP) sat over page content while scrolling. It is now docked below the invite scroll area, and active-link tracking follows the new scroll container.
- **Placeholders:** input placeholders ignored the language switch. They now change with the EN / AR / dual mode.
- **Date plaque wrapping:** the year "٢٠٢٧" and "6:16 PM" could break onto their own lines; they are now kept together.
- **RSVP validation:** the form had `novalidate` and accepted an empty submit, confirming a reply as "Dear Guest". Now an empty name or contact shows an inline bilingual message (`role="alert"`), highlights the missing fields and moves focus to the first one. The message is **NATIVE-REVIEW** in Arabic: «يُرجى كتابة الاسم والبريد الإلكتروني أو رقم الهاتف ليعرف المضيفون صاحب الرد.»

### New Arabic strings for native review (NATIVE-REVIEW)
1. التاريخ الهجري تقريبي حسب رؤية الهلال
2. أوقات تجريبية تُخصَّص حسب مدينتكم وتاريخكم
3. يُرجى كتابة الاسم والبريد الإلكتروني أو رقم الهاتف ليعرف المضيفون صاحب الرد.

### Re-verification
- 0 console/page errors and 0 horizontal overflow at 390x844 and 1440x900, in dual, EN-only and AR-only (RTL) modes, closed and open.
- `shots/` (01–10), `shots/flow.mp4`, `shots/contact.jpg` and `contact.jpg` regenerated after the fixes.
