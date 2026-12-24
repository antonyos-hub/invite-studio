# Grammar Report: Nikkah Ceremony Invitation (`nikkah`)

Checked: December 24, 2026 (Phoenix time). File checked: `index.html`. `assets/` holds only font files (`fonts/*.woff2` and `fonts.css`), so it has no text.
Backup of the folder before any change: `../nikkah_backup_before_grammar/`

> **This was an AI proofreading pass. It does not replace the native Arabic speaker review, which is still required** before any buyer sees this invite or it is listed. The Bismillah and the marriage dua also need a religious check.

## Summary

| Language | Fixes applied |
|---|---|
| English | 3 |
| Arabic | 2 |

Only text changed. No layout, font, color, CSS or behavior changed. The one script change is inside an Arabic confirmation string: it now shows the guest count as an Arabic-Indic digit, using the `arDigits` array the page already has.

## Changes applied

| # | Before | After | Language | Reason |
|---|---|---|---|---|
| 1 | Your presence and heartfelt duas are our dearest gift. Kindly, no boxed gifts at the masjid. | Your presence and heartfelt duas are our dearest gift. Kindly refrain from bringing boxed gifts to the masjid. | English (Duas & Gifts) | "Kindly, no boxed gifts…" is an awkward fragment with a misplaced comma. |
| 2 | Blessings for the newlyweds accompanied by traditional dates and mithai favors. | A collective dua for the newlyweds, accompanied by traditional dates and mithai favors. | English (Program, 12:45 PM) | The original reads awkwardly, and the title "Collective Dua & Sweets" and the Arabic `الدعاء الجماعي` both say "collective dua". Added the missing comma. |
| 3 | Nikkah Ceremony Of | Nikkah Ceremony of | English (kicker above the couple's names) | In title case, a short preposition like "of" stays lowercase. The kicker is displayed in uppercase by CSS, so it looks the same on screen. |
| 4 | إشهار عقد النكاح وتوقيع العقد بحضور الشهود والعائلتين. | عقد النكاح وتوقيعه وإشهاره بحضور الشهود والعائلتين. | Arabic (Program, 12:20 PM) | `العقد` was repeated. The new wording uses pronouns (توقيعه وإشهاره) and follows the order of the English title "Ijab-o-Qubool & Signing". |
| 5 | تم تسجيل حضور ${name} (${cnt} ضيف). … | تم تسجيل حضور ${name} (عدد الضيوف: ${arDigits[Number(cnt)]}). … | Arabic (RSVP confirmation, built in JS) | "${cnt} ضيف" always used the singular ضيف, which is wrong for 2 (ضيفان) and for 3–5 (ضيوف). It also showed a Western digit in Arabic mode. The neutral phrasing works for every count and uses Arabic-Indic digits. |

## Sacred text check (verified only, not changed)

| Text | Where | Result |
|---|---|---|
| Bismillah `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ` | Behind the gatefold, and top of page 1 | **Matches** the standard text (Quran 1:1, imlaei). The raw bytes differ only in the order of the shadda and the vowel, which is canonically equivalent under Unicode NFC and renders the same. |
| `بِسْمِ اللَّهِ` | Oval crest on the belly band | **Matches** the first two words of the Bismillah exactly (apart from the same shadda-order detail). |
| Marriage dua `بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ` | Dua cartouche on page 1 | **Differs from the narrated hadith.** In Sunan al-Tirmidhi 1091 and Sunan Abi Dawud 2130 the wording is `بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ`, with the singular لَكَ / عَلَيْكَ. The demo uses the dual لَكُمَا / عَلَيْكُمَا, a common form on invitations addressed to both spouses. The diacritics on the rest of the words are correct. **Not changed, as instructed.** The religious reviewer or buyer should choose between the narrated singular and the dual form. |
| English translation of the dua | Under the cartouche | Matches the dual Arabic ("you both"). No change. |

## For a native speaker to decide (not changed)

1. **`ساحة مسجد وحدائق النور`** (page 1 and the venue page) is an awkward construct for "The Courtyard at Al-Noor Masjid & Gardens". `ساحة مسجد النور وحدائقه` is clearer.
2. **Navigation labels.** Page 1's next button says `برنامج الحفل`, but page 3's RSVP button says `تأكيد الحضور` where the English says "RSVP" and the tab says `الرد`. Consider `← البرنامج` and `تأكيد الحضور ←` / `الرد ←` for consistency.
3. **`تفضيل الغداء (حلال بالكامل)`** leaves out "Zabiha", which the English "All Zabiha Halal" includes.
4. **`هل ستحضرون؟`** is correct. The wedding demo uses the more formal `هل ستشرفوننا بالحضور؟`. Pick one style across the shop if you want them to match.
5. **Lunch option `قائمة الغداء الحلال`** is fine. `القائمة الحلال العادية` is an alternative for "Standard Halal Menu".
6. **`إغلاق`** on the Fold button means "close". It is acceptable, and `طيّ` would match "Fold" more literally.
7. **Countdown unit labels** `يوم / ساعة / دقيقة / ثانية` are singular (see the wedding report, item 7).
8. **Numerals.** Arabic-Indic digits are used consistently in Arabic mode. The page counters "01 / 04" stay in Western digits and LTR by design.

## Screenshots (390 px wide, phone size)

- English: `shots/grammar_check_en_01_cover.png`, `_en_02_invite.png`, `_en_03_program.png`, `_en_04_venue.png`, `_en_05_rsvp.png`, `_en_06_rsvp_confirmed.png`
- Arabic: `shots/grammar_check_ar_01_cover.png`, `_ar_02_invite.png`, `_ar_03_program.png`, `_ar_04_venue.png`, `_ar_05_rsvp.png`, `_ar_06_rsvp_confirmed.png`

No console or page errors came up. The layout, tabs, buttons and RTL rendering look the same as before.

---

## Round 2: open questions resolved (December 24, 2026, Phoenix time)

Text-only wording fixes that resolve the "For a native speaker to decide" items above. No layout, font, color, CSS or script changed. The state before this round is the first-pass version of `index.html`. The original folder backup `../nikkah_backup_before_grammar/` is unchanged.

| # | Before | After | Language | Reason |
|---|---|---|---|---|
| 1 | ساحة مسجد وحدائق النور (×2: page 1 date line and venue page) | ساحة مسجد النور وحدائقه | Arabic (venue name) | Clearer construct: "the courtyard of Al-Noor Masjid and its gardens". |
| 2 | البرنامج → (page 3 back button) | برنامج الحفل → | Arabic (navigation) | Matches `برنامج الحفل` on page 1, so every label is the same kind of noun phrase. |
| 3 | العودة للبداية (page 4) | بداية الدعوة | Arabic (navigation) | A noun phrase, like the other navigation labels (الدعوة, برنامج الحفل, المكان, تأكيد الحضور), instead of a verbal "back to start" phrase. |
| 4 | يوم / ساعة / دقيقة / ثانية | أيام / ساعات / دقائق / ثوانٍ | Arabic (countdown labels) | Plural labels, as requested. |
| 5 | يسعدني الحضور / أعتذر عن الحضور | يقبل بكل سرور / يعتذر بكل أسف | Arabic (RSVP choices) | The English "Joyfully Accepts" / "Regretfully Declines" is third person, so the Arabic is now third person too, and it matches the wedding demo. |

The other Arabic navigation labels were already noun phrases and were left as they are: `← برنامج الحفل`, `الدعوة →`, `← المكان`, `← تأكيد الحضور`, `المكان →`. The arrows were not changed.

Kept as instructed, not edited: the dual marriage dua `بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ` (the narrated hadith uses the singular لَكَ / عَلَيْكَ). It is noted in REVIEW_NOTES.md for the native/religious reviewer.

### Screenshots after round 2 (390 px wide, phone size)

- `shots/grammar_fix2_en_01_cover.png`, `shots/grammar_fix2_en_02_opened.png`, `shots/grammar_fix2_en_03_rsvp_confirmed.png`
- `shots/grammar_fix2_ar_01_cover.png`, `shots/grammar_fix2_ar_02_opened.png`, `shots/grammar_fix2_ar_03_rsvp_confirmed.png`
- Extra pages: `shots/grammar_fix2_{en,ar}_02b_program.png`, `_02c_venue.png`, `_02d_rsvp.png`

No console, page or failed-request errors came up in EN or AR mode. The layout, tabs and RTL rendering look the same as before.
