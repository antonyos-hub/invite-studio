# Grammar Report: Arabic/English Muslim Wedding (`arabic-muslim-wedding`)

Checked: December 24, 2026 (Phoenix time). File checked: `index.html`. `assets/` holds only font files (`fonts/*.woff2` and `fonts.css`), so it has no text.
Backup of the folder before any change: `../arabic-muslim-wedding_backup_before_grammar/`

> **This was an AI proofreading pass. It does not replace the native Arabic speaker review, which is still required** before any buyer sees this invite or it is listed. Religious wording (the Bismillah and Surah Ar-Rum 30:21) also needs a religious check.

## Summary

| Language | Fixes applied |
|---|---|
| English | 4 (3 distinct changes; one button label appears twice) |
| Arabic | 2 |

Only text changed. No layout, font, color, CSS or behavior changed. The one script change is inside an Arabic confirmation string: it now shows the guest count as an Arabic-Indic digit, using the `easternDigits` array the page already has.

## Changes applied

| # | Before | After | Language | Reason |
|---|---|---|---|---|
| 1 | Solemnization of the marriage contract, Quran recitation, and light dates & tea reception. | Solemnization of the marriage contract, Quran recitation, and a light reception of dates and Arabic coffee. | English (Nikah card) | "light dates & tea reception" is awkward. The English also said **tea**, while the Arabic says القهوة العربية (Arabic coffee), which matches the review notes. The English now matches the Arabic. |
| 2 | Your presence and heartfelt duas are our greatest blessing. Kindly, no boxed gifts. | Your presence and heartfelt duas are our greatest blessing. Kindly refrain from bringing boxed gifts. | English (Duas & Gifts) | "Kindly, no boxed gifts." is an awkward fragment with a misplaced comma. |
| 3 | Add .ics (×2: Nikah and Walima cards) | Add to Calendar | English (event buttons) | ".ics" is a file-format term that guests won't know. The new label matches the Arabic أضف للتقويم and the "Save Both Events to Calendar (.ics)" button. |
| 4 | اترك دعاءً أو تهنئة للعروسين | اترك دعاءً أو تهنئة للعروسين (اختياري) | Arabic (RSVP dua label) | The English label says "(Optional)" but the Arabic left it out. The Nikkah demo already includes (اختياري). |
| 5 | تم تسجيل رد ${name} (${count} ضيف) بنجاح. … | تم تسجيل رد ${name} (عدد الضيوف: ${easternDigits[Number(count)]}) بنجاح. … | Arabic (RSVP confirmation, built in JS) | "${count} ضيف" always used the singular ضيف, which is wrong for 2 (ضيفان) and for 3–6 (ضيوف). It also showed a Western digit in Arabic mode. The neutral phrasing "عدد الضيوف: ٣" works for every count and uses Arabic-Indic digits. |

## Sacred text check (verified only, not changed)

| Text | Where | Result |
|---|---|---|
| Bismillah `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ` | Door reveal (behind the doors) and top of the hero card | **Matches** the standard text (Quran 1:1, imlaei, from Quran.com and alquran.cloud). The raw bytes differ only in the order of the shadda and the vowel on each shadda-bearing letter. The two are canonically equivalent under Unicode NFC and render the same. |
| Surah Ar-Rum 30:21 `وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً` | Verse cartouche | **Matches** the standard imlaei text of the first half of 30:21, again with only the shadda/vowel order differing (equal under NFC). **Note:** the verse is quoted only up to وَرَحْمَةً. The closing clause `ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ` is left out. Partial quotation is common on invitations, but the reviewer or buyer should confirm it is acceptable. In the Uthmani script the spellings differ (ءَايَٰتِهِۦٓ، أَزْوَٰجًا، لِّتَسْكُنُوٓا۟). That is a script convention, not an error. |
| Verse reference `سورة الروم · آية ٢١` | Under the cartouche | Correct. |
| English translation of the verse | Under the cartouche | A faithful rendering of the quoted portion. No change. |

## For a native speaker to decide (not changed)

1. **English and Arabic gifts notes don't match.** The English says "Kindly refrain from bringing boxed gifts," but the Arabic `حضوركم ودعاؤكم الصادق هو أجمل هدية لنا.` leaves that out. Suggested Arabic addition: `نلتمس عدم إحضار هدايا مغلفة.`
2. **English and Arabic dining notes don't match.** The English says "100% Zabiha Halal banquet dinner, artisanal desserts, and Arabic coffee. Alcohol-free event." The Arabic `عشاء حلال بالكامل مع القهوة العربية والحلويات الشرقية.` leaves out "Zabiha" and "alcohol-free". Suggested addition: `ذبيحة حلال … والمناسبة خالية من الكحول.`
3. **English and Arabic attire notes don't match.** The English lists "kaftans, thobes, abayas, or evening wear," and the Arabic doesn't.
4. **Opening line.** The English says "With the blessings of Allah," while the Arabic `بحمد الله وشكره` means "With praise and thanks to Allah". Both are fine, but they aren't the same phrase.
5. **`دعوة زفاف كريمة`** on the door cover is understandable but a little unusual. `دعوة زفاف` alone, or `دعوة كريمة لحضور حفل الزفاف`, may read more naturally.
6. **`الموقع`** on the Map button means "location". `الخريطة` ("map") would match the English more closely.
7. **Countdown unit labels** `يوم / ساعة / دقيقة / ثانية` are singular and don't change with the number. That is acceptable as a unit label, but some designs prefer `أيام / ساعات / دقائق / ثوانٍ`.
8. **RSVP choices.** `يسعدني الحضور` / `أعتذر عن الحضور` are in the first person, while the English "Joyfully Accepts" / "Regretfully Declines" is in the third person. Both are normal RSVP conventions. `يسعدنا الحضور` (plural) would match the polite plural used in `هل ستشرفوننا بالحضور؟`.
9. **`حضوركم ودعاؤكم الصادق هو أجمل هدية لنا.`** The predicate `هو` is singular after a compound subject, which is acceptable. `هما` is also possible.
10. **Placeholder dua** `بارك الله لكما وبارك عليكما…` uses the dual (لكما / عليكما). The narrated hadith (Tirmidhi 1091, Abu Dawud 2130) uses the singular `بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ`. The dual form is widely used on invitations. This is for the religious reviewer to decide. See the Nikkah report.
11. **Mixed-direction placeholder.** The RSVP dua placeholder mixes Latin and Arabic (`BarakAllahu lakuma wa baraka 'alaykuma... / بارك الله لكما وبارك عليكما...`). In Arabic mode the Latin words wrap across lines (visible in `shots/grammar_check_ar_02_opened_full.png`). This is a display issue, not grammar. Showing only the Arabic in Arabic mode would fix it.
12. **Numerals.** Arabic-Indic digits are used consistently in the Arabic dates, times, addresses and countdown, as the review notes intend. Maghrebi buyers may prefer Western digits.

## Screenshots (390 px wide, phone size)

- `shots/grammar_check_en_01_cover.png`, `shots/grammar_check_en_02_opened_full.png`, `shots/grammar_check_en_03_rsvp_confirmed.png`
- `shots/grammar_check_ar_01_cover.png`, `shots/grammar_check_ar_02_opened_full.png`, `shots/grammar_check_ar_03_rsvp_confirmed.png`
- `shots/grammar_check_dual_02_opened_full.png` (the EN / عربي dual mode)

No console or page errors came up. The layout, buttons and RTL rendering look the same as before.

---

## Round 2: open questions resolved (December 24, 2026, Phoenix time)

Text-only wording fixes that resolve the "For a native speaker to decide" items above. No layout, font, color or CSS changed. One small script addition, listed in row 9, swaps the dua placeholder text and its `dir` when the language changes. Nothing else in the behavior changed. The state before this round is the first-pass version of `index.html`. The original folder backup `../arabic-muslim-wedding_backup_before_grammar/` is unchanged.

| # | Before | After | Language | Reason |
|---|---|---|---|---|
| 1 | حضوركم ودعاؤكم الصادق هو أجمل هدية لنا. | حضوركم ودعاؤكم الصادق هو أجمل هدية لنا. ونرجو التكرم بعدم إحضار هدايا مغلفة. | Arabic (Duas & Gifts) | The Arabic was missing the no-boxed-gifts line that the English has ("Kindly refrain from bringing boxed gifts"). |
| 2 | عشاء حلال بالكامل مع القهوة العربية والحلويات الشرقية. | مأدبة عشاء من ذبيحة حلال بالكامل، مع الحلويات الشرقية والقهوة العربية. والمناسبة خالية من الكحول. | Arabic (Halal Dining) | Added "Zabiha" (ذبيحة حلال) and "alcohol-free" (خالية من الكحول) to match the English. The order now follows the English (dinner, desserts, coffee). The existing wording الحلويات الشرقية was kept. |
| 3 | ملابس رسمية محتشمة أو تقليدية أنيقة تناسب أجواء الحفل. | ملابس رسمية محتشمة أو تقليدية أنيقة، مثل القفاطين والأثواب والعبايات أو ملابس السهرة. | Arabic (Attire) | Added the clothing examples from the English (kaftans, thobes, abayas, or evening wear). |
| 4 | With the blessings of Allah, the Al-Mansoor & Haddad families… | With praise and gratitude to Allah, the Al-Mansoor & Haddad families… | English (opening line) | Now matches the Arabic بحمد الله وشكره ("with praise and thanks to Allah"). |
| 5 | دعوة زفاف كريمة | دعوة لحضور حفل الزفاف | Arabic (door cover) | The old phrase was understandable but unusual. The new one is the natural "Invitation to attend the wedding". |
| 6 | الموقع (×2: Nikah and Walima map buttons) | الخريطة | Arabic (Map buttons) | "Map", matching the English "Map", rather than "location". |
| 7 | يوم / ساعة / دقيقة / ثانية | أيام / ساعات / دقائق / ثوانٍ | Arabic (countdown labels) | Plural labels, as requested. |
| 8 | يسعدني الحضور / أعتذر عن الحضور | يقبل بكل سرور / يعتذر بكل أسف | Arabic (RSVP choices) | The English "Joyfully Accepts" / "Regretfully Declines" is third person, so the Arabic is now third person too. The masculine singular is used as the generic form, the same way Arabic forms usually do. |
| 9 | Dua placeholder: `BarakAllahu lakuma wa baraka 'alaykuma... / بارك الله لكما وبارك عليكما...` in every mode. The mixed text wrapped badly in Arabic mode. | Arabic mode: `بارك الله لكما وبارك عليكما...` with `dir="rtl"`. EN and dual modes: the mixed placeholder as before, with `dir="auto"` added to the textarea. | Arabic (RSVP dua placeholder) | Arabic-only placeholder in AR mode, right-aligned with correct bidi. The language switcher now sets the placeholder and `dir`. The dua wording itself is unchanged. |

Kept as instructed, not edited: the dual dua `بارك الله لكما وبارك عليكما` (the narrated hadith uses the singular لَكَ / عَلَيْكَ) and the partial quote of Surah Ar-Rum 30:21, which stops at وَرَحْمَةً. Both are noted in REVIEW_NOTES.md for the native/religious reviewer. No Quranic text was touched.

### Screenshots after round 2 (390 px wide, phone size)

- `shots/grammar_fix2_en_01_cover.png`, `shots/grammar_fix2_en_02_opened.png`, `shots/grammar_fix2_en_03_rsvp_confirmed.png`
- `shots/grammar_fix2_ar_01_cover.png`, `shots/grammar_fix2_ar_02_opened.png`, `shots/grammar_fix2_ar_03_rsvp_confirmed.png`
- Extra: `shots/grammar_fix2_{en,ar,dual}_02b_dua_placeholder.png` (RSVP dua field)

No console, page or failed-request errors came up in EN, AR or dual mode. The dua placeholder switches correctly when the language changes. The layout looks the same as before.
