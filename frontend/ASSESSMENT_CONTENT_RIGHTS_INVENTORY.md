# Assessment Content-Rights Inventory — Personality Prism

**Status:** EVIDENCE INVENTORY FOR HUMAN LEGAL/CONTENT REVIEW. NOT PUBLISHED.
**Date compiled:** 2026-08-08
**Scope:** Every assessment present in the repository.
**Rules followed:**
- No assessment items, scoring, names, or customer-facing copy were changed.
- No claim of legal clearance is made.
- No source or citation was invented.
- A comment asserting ownership is **not** treated as proof; undocumented content is marked **UNVERIFIED — DO NOT SELL**.
- Status categories used: `DOCUMENTED ORIGINAL`, `DOCUMENTED LICENSED`, `DOCUMENTED PUBLIC DOMAIN`, `UNVERIFIED — DO NOT SELL`.

> **Retirement note — 2026-12-27:** The eight assessments recorded in this inventory (internal ids `mbti`, `enneagram`, `big_five`, `disc`, `hexaco`, `hpi`, `sixteenpf`, `mmpi`) were retired from the Personality Prism app on 2026-12-27. Their question banks, result data, pages, and scoring code were removed from the repository, and new submissions for them are rejected. This note records the removal only. It does not change any status in this inventory and makes no claim of clearance, validation, or licensing. Saved user records remain in the database for read, export, and deletion only.

> Renaming a product does **not** resolve rights in questions, scoring, norms, report language, type-description text, or trademarks. Several question banks explicitly state they follow a named third-party "blueprint" while also claiming original wording — the *structure, factor names, facet labels, and scale names* are still derived from proprietary or trademarked instruments.

---

## Assessment 1 — Four Preferences Profile (internal: `mbti`)

1. **Customer-visible name:** "Four Preferences Profile" (see `src/utils/frameworks.js:20`). Test page renders H1 "Four Preferences Profile" with subtitle "Based on the research of Myers & Briggs · educational self-reflection" (`src/pages/MBTITest.jsx:131-132`). On results, the PDF title is "MBTI-style Personality Report" (`src/components/results/generatePDF.jsx:30`).
2. **Internal ID / route:** `id: 'mbti'`; test page `MBTITest` → result page `Results` (`src/utils/frameworks.js:19,29`; `src/pages/MBTITest.jsx`). Entity: `TestResult`.
3. **Question-bank file & item count:** `src/components/test/questionsData.jsx`. **60 items** in the bank (15 per pair × 4 pairs: EI, SN, TF, JP); 60 selected each session. File header: "15 items per pair (60 total)".
4. **Claimed source of questions/items:** File header `questionsData.jsx:1-8`: "MBTI-Style Preference Profile — Blueprint-aligned questions" / "Source: Myers & Briggs Foundation official structure (myersbriggs.org)" / "No official MBTI items reproduced. Original wording only." On-page tag (`MBTITest.jsx:143`): "Original Pansophy questions".
5. **Claimed source of scoring / thresholds / labels / type mapping:** `src/utils/assessmentScoring.js` (`scoreMbtiAssessment`). Original computational algorithm (per-pair percentage via `answer * direction`, tie/inconclusive guard). No external norms or thresholds cited; the A/T "variant" is derived from average response strength (no cited source). Type letters (E/I, S/N, T/F, J/P) and the 16-profile mapping follow the four-preference-pair structure attributed to "Myers & Briggs Foundation official structure" in the question-bank header.
6. **Claimed source of result/report text:** `src/pages/Results.jsx` consumes `src/components/test/personalityData.jsx`, whose header says "Complete personality type data for all 16 MBTI types". **No source/author attribution is present in `personalityData.jsx`.** Each entry provides a type name, tagline, description, strengths, weaknesses, careers, famousPeople, and `cognitiveFunctions` (e.g. "Ni", "Te", "Fi", "Se").
   - **Critical evidence:** The type names and taglines closely match those published by 16Personalities.com (a copyrighted third-party site). Example — INTJ: name `"Architect"`, tagline `"Imaginative and strategic thinkers with a plan for everything"`, group `"analysts"` (`personalityData.jsx:5-9`). 16Personalities.com uses "INTJ – Architect", tagline "Imaginative and strategic thinkers, with a plan for everything", group "Analysts". Other entries follow the same pattern (INTP "Logician" / "Innovative inventors with an unquenchable thirst for knowledge", group "analysts"). The `famousPeople` lists (e.g. "Elon Musk", "Isaac Newton") also match common 16Personalities-style attributions.
7. **Repository references to protected third-party names:**
   - Comment (question bank): `questionsData.jsx:1-2` — "MBTI-Style", "Myers & Briggs Foundation official structure (myersbriggs.org)".
   - Comment (scoring): `assessmentScoring.js:20,24` — "MBTI-style preference pairs", `scoreMbtiAssessment`.
   - Public UI: `MBTITest.jsx:132` ("Based on the research of Myers & Briggs"); `Types.jsx:84` ("Take the MBTI-style Test"); `NavigationTracker.jsx:10` (SEO "MBTI-style Personality Test"); `CompareScores.jsx:13` ("MBTI-style"); `HelpCenter.jsx:33` ("MBTI-style Personality Test"); `TermsOfUse.jsx:42` ("MBTI-style preferences"); `AICoach.jsx:13,474`; `TestSummaryTable.jsx:8`; `generatePDF.jsx:25,30`.
   - Internal: `frameworks.js:5-7,19,29`; `aiCoachActive.js:25-27`; `profileInsights.js:63-84`; `TestHistory.jsx:13,38,41,108,109,177`; `Profile.jsx:19,185,187,273`; `AllTypes.jsx:9`; `MyTypes.jsx:26-32`; `Test.jsx:21,34,41,44,75`; `TypeDetail.jsx:195,414`; `Layout.jsx:285`; `pages.config.js:61,87`; `TestPreviewModal.jsx:9`; `personalityData.jsx:1`; `QuestionExplanations.jsx:2`; `QuestionAnalysisHelper.jsx:5,10,14,22`; `QuestionAnalysis.jsx:153`; `CoachingChat.jsx:64` ("expert personality coach specializing in MBTI types"); AI prompts `aiCoach/entry.ts:14,31`; `aiActionStudio/entry.ts:30` ("MBTI-style preferences"); `generatePersonalityReport/entry.ts` (entity `TestResult`, key `sixteen_type`).
   - Tests: `featureRegression.test.js:50,68,111,231-240,328`; `profileInsights.test.js:13`; `assessmentScoring.test.js:7,10,17,26,33`; `accountPrivacy.test.js:139,146,166,171-176`.
8. **Statements claiming original / licensed / validated / public-domain / blueprint / adapted:**
   - "Original wording only" / "No official MBTI items reproduced" (`questionsData.jsx:8`).
   - "Blueprint-aligned questions" (`questionsData.jsx:1`).
   - On-page tag "Original Pansophy questions" (`MBTITest.jsx:143`).
   - "Provides original educational assessments using MBTI-style preferences" (`TermsOfUse.jsx:42`).
9. **Contradictions:**
   - The question bank cites "Myers & Briggs Foundation **official** structure" as the blueprint while simultaneously claiming "Original wording only." The items may be original, but the **structure, dimension labels, and 16-profile mapping** are an unlicensed derivation of a trademarked third-party framework (MBTI is a registered trademark of The Myers-Briggs Company).
   - The result/type-description file `personalityData.jsx` carries **no "original" or "blueprint" claim at all** and contains names/taglines/famous-people lists that closely resemble 16Personalities.com (a third-party copyrighted site). This is undeclared third-party derivation, not covered by the question bank's "original wording" claim.
10. **Evidence files/paths:** `src/components/test/questionsData.jsx` (header + 60 items); `src/utils/assessmentScoring.js`; `src/components/test/personalityData.jsx`; `src/pages/MBTITest.jsx`; `src/pages/Results.jsx`; `src/pages/Types.jsx`; `src/components/results/generatePDF.jsx`; `src/lib/NavigationTracker.jsx`; `src/utils/frameworks.js`; `base44/functions/aiCoach/entry.ts`; `base44/functions/aiActionStudio/entry.ts`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** The question *wording* is claimed original, but (a) the four-preference structure is an unlicensed derivation of a trademarked framework, and (b) the type-description content (`personalityData.jsx`) is unattributed and closely resembles 16Personalities.com — a copyrighted third-party source — with no license or permission documented anywhere in the repository.
12. **Unresolved questions requiring a human decision:**
   - Was `personalityData.jsx` (type names, taglines, descriptions, careers, famous-people lists) written from scratch or adapted from 16Personalities.com? If adapted, is there a license/permission? This must be resolved before any sale.
   - Is use of the MBTI trademark and four-letter type codes permissible for an unaffiliated educational product, or must they be removed?
   - Are the cognitive-function labels (Ni/Te/Fi/Se) derived from a specific copyrighted source?

---

## Assessment 2 — Nine Motivation Patterns (internal: `enneagram`)

1. **Customer-visible name:** "Nine Motivation Patterns" (`frameworks.js:34`); test page H1 "Nine Motivation Patterns", subtitle "Based on the research of Riso & Hudson" (`EnneagramTest.jsx:127-128`). Results show "Enneagram Type {n}" with type names from `EnneagramResults.jsx`.
2. **Internal ID / route:** `id: 'enneagram'`; test `EnneagramTest` → result `EnneagramResults`. Entity: `EnneagramResult`.
3. **Question-bank file & item count:** `src/components/test/enneagramQuestionsData.jsx`. **99 items** (11 per type × 9 types); 60 selected each session (file header: "11 items per type (99 total), 60 selected each session").
4. **Claimed source of questions/items:** File header `enneagramQuestionsData.jsx:1-9`: "Enneagram Preference Profile — Blueprint-aligned questions" / "Source: Riso-Hudson Enneagram Institute (enneagraminstitute.com)" / "Item design (per Riso-Hudson blueprint): Primary theme = core motivation / basic fear / basic desire" / "All wording is original — no RHETI items reproduced". On-page tag (`EnneagramTest.jsx:139`): "Riso-Hudson Enneagram Institute".
5. **Claimed source of scoring / labels / type mapping:** `assessmentScoring.js` (`scoreEnneagramAssessment`) — original algorithm (normalize per type by max possible, tie guard). Type names ("The Reformer" … "The Peacemaker") are defined inline in `EnneagramTest.jsx:22-26` and again in `EnneagramResults.jsx:11-21`. No scoring source cited beyond the blueprint.
6. **Claimed source of result/report text:** `EnneagramResults.jsx` `TYPE_DATA` (lines 11-21) provides per-type name, tagline, and description (e.g. Type 1 "The Reformer" / "Principled, purposeful, self-controlled" / "You are driven by a deep need to be good…"). **No source/author attribution** is present in the file. The type names and taglines are the standard labels published by the Riso-Hudson Enneagram Institute.
7. **Repository references to protected third-party names:**
   - Comment: `enneagramQuestionsData.jsx:2,5,9` — "Riso-Hudson Enneagram Institute (enneagraminstitute.com)", "Riso-Hudson blueprint", "no RHETI items reproduced".
   - Public UI: `EnneagramTest.jsx:128,139` ("Based on the research of Riso & Hudson", "Riso-Hudson Enneagram Institute"); `HelpCenter.jsx:33` ("Enneagram-style"); `TermsOfUse.jsx:42` ("Enneagram concepts").
   - Internal: `frameworks.js:5,33`; `aiCoachActive.js:29`; `profileInsights.js`; `TestHistory.jsx:14,43`; `AICoach.jsx:474`; `AllTypes.jsx:10`; `Test.jsx:22`; `MyTypes.jsx`; AI prompts `aiCoach/entry.ts:15,35`; `aiActionStudio/entry.ts:31`; `generatePersonalityReport/entry.ts:11-14`; `personality_assistant.jsonc:4` ("Enneagram").
8. **Rights-claim statements:**
   - "All wording is original — no RHETI items reproduced" (`enneagramQuestionsData.jsx:9`).
   - "Blueprint-aligned questions" / "per Riso-Hudson blueprint" (`enneagramQuestionsData.jsx:1,5`).
9. **Contradictions:**
   - The bank says questions are "original" yet explicitly "per Riso-Hudson blueprint" and sourced from "the Enneagram Institute." The core-motivation/basic-fear/basic-desire framework and the nine type definitions are the Riso-Hudson system; the structure is an unlicensed derivation even if item wording is original.
   - The result `TYPE_DATA` uses the canonical Riso-Hudson type **names and taglines** ("The Reformer", "Principled, purposeful, self-controlled", etc.) with **no attribution or license**, while the test page simultaneously credits "Riso-Hudson Enneagram Institute" as a source — an internal inconsistency between crediting the source for questions but not for the result descriptions.
10. **Evidence files/paths:** `src/components/test/enneagramQuestionsData.jsx`; `src/utils/assessmentScoring.js`; `src/pages/EnneagramTest.jsx`; `src/pages/EnneagramResults.jsx`; `src/utils/frameworks.js`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** Question wording is claimed original, but the type names/taglines/descriptions in the results are the standard Riso-Hudson Enneagram Institute content with no documented license or permission.
12. **Unresolved questions:**
   - Is there a license or permission to reproduce the nine Riso-Hudson type names and taglines in `EnneagramResults.jsx`? If not, must the descriptions be rewritten from scratch and the "Riso-Hudson" attribution removed?
   - Does naming "Riso-Hudson Enneagram Institute" as a source on the test page imply an endorsement/affiliation that must be removed?

---

## Assessment 3 — Big Five Trait Profile (internal: `bigfive`)

1. **Customer-visible name:** "Big Five Trait Profile" (`frameworks.js:48`); test page H1 "Big Five Trait Profile", subtitle "Based on the research of Costa & McCrae — OCEAN model" (`BigFiveTest.jsx:122-123`), and "Based on Costa & McCrae NEO PI-R research methodology" (`BigFiveTest.jsx:135`). Result page heading "Big Five OCEAN".
2. **Internal ID / route:** `id: 'bigfive'`; test `BigFiveTest` → result `BigFiveResults`. Entity: `BigFiveResult`.
3. **Question-bank file & item count:** `src/components/test/bigFiveQuestionsData.jsx`. **100 items** (20 per domain × 5 domains); 60 selected each session (12 per domain).
4. **Claimed source of questions/items:** File header `bigFiveQuestionsData.jsx:1-16`: "Big Five Trait Profile — Blueprint-aligned questions" / "Source: IPIP public-domain framework (ipip.ori.org) + BFI-2 domain/facet structure (Soto & John 2017 — domains + 15 facets)" / "No BFI-2 item text reproduced — original wording only." On-page tags (`BigFiveTest.jsx:138`): "IPIP Public Domain", "BFI-2 Framework", "Human-crafted questions".
5. **Claimed source of scoring / labels / type mapping:** `assessmentScoring.js` (`scoreBigFiveAssessment`) — original algorithm (reverse-key handling, bounded-range → percentage). Dimension names (O/C/E/A/N, "Openness"…"Neuroticism") defined inline in `BigFiveTest.jsx:22-24` and `BigFiveResults.jsx:12`. Facet structure follows BFI-2 (Soto & John 2017). No norms cited.
6. **Claimed source of result/report text:** `BigFiveResults.jsx` — original descriptive text; asserts "The Big Five is the gold standard of personality science" (line 75). `BigFiveTypes.jsx:38` repeats "The gold standard of personality science." Per-dimension deep dive in `src/pages/BigFiveTraitDetail.jsx` (original descriptions). No third-party text reproduced is identified, but "gold standard" is an unverified scientific claim (see HelpCenter which says tests are *not* independently validated — an internal contradiction).
7. **Repository references to protected third-party names:**
   - Comment: `bigFiveQuestionsData.jsx:2,3,7,16` — "IPIP public-domain framework (ipip.ori.org)", "BFI-2 domain/facet structure", "Soto & John 2017", "No BFI-2 item text reproduced".
   - Public UI: `BigFiveTest.jsx:123,135,138` — "Costa & McCrae", "NEO PI-R research methodology", "IPIP Public Domain", "BFI-2 Framework".
   - Internal: `frameworks.js:47-58`; `assessmentScoring.js:221`; `profileInsights.js`; `TestHistory.jsx:15`; `AllTypes.jsx:11`; `Test.jsx:23`; `MyTypes.jsx`; AI prompts; `personality_assistant.jsonc:4`.
8. **Rights-claim statements:**
   - "IPIP public-domain framework" (`bigFiveQuestionsData.jsx:2`; `BigFiveTest.jsx:138`).
   - "Blueprint-aligned questions" (`bigFiveQuestionsData.jsx:1`).
   - "No BFI-2 item text reproduced — original wording only" (`bigFiveQuestionsData.jsx:16`).
   - "gold standard of personality science" (`BigFiveResults.jsx:75`; `BigFiveTypes.jsx:38`).
9. **Contradictions:**
   - The bank cites both **IPIP (public domain)** and **BFI-2 / Soto & John 2017**. BFI-2 is a copyrighted instrument; its facet *names* are descriptive but reproducing its item/structure without a license is a rights question. The bank claims "original wording" while "aligned to" BFI-2 facets — a derivative-structure claim.
   - `BigFiveResults.jsx:75` calls Big Five "the gold standard of personality science," but `HelpCenter.jsx:32` says Pansophy's "specific questions, scoring, and reports have **not yet been independently psychometrically validated**." The marketing language overstates the validation status of *this product's* Big Five implementation.
   - The test page attributes items to "Costa & McCrae NEO PI-R research methodology," but the question bank actually cites IPIP + BFI-2, not NEO PI-R — an attribution mismatch between the test page and the question bank.
10. **Evidence files/paths:** `src/components/test/bigFiveQuestionsData.jsx`; `src/utils/assessmentScoring.js`; `src/pages/BigFiveTest.jsx`; `src/pages/BigFiveResults.jsx`; `src/pages/BigFiveTypes.jsx`; `src/pages/BigFiveTraitDetail.jsx`; `src/utils/frameworks.js`; `src/pages/HelpCenter.jsx`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** The IPIP framework is genuinely public domain (a documented basis exists for that portion), but the BFI-2 facet-structure derivation (Soto & John 2017 — a copyrighted instrument) and the "NEO PI-R" attribution on the test page are unverified, and "gold standard" is an unverified scientific claim for this product.
12. **Unresolved questions:**
   - Is using the BFI-2 facet *taxonomy* (15 facet names across 5 domains) without a license permissible, or must the facet structure be removed?
   - The test page says "Based on Costa & McCrae NEO PI-R research methodology" but the bank says IPIP + BFI-2. Which attribution is correct, and must the incorrect one be removed?
   - Must the "gold standard" claim be softened given HelpCenter admits the product is not independently validated?

---

## Assessment 4 — Six-Domain Trait Profile (internal: `hexaco`)

1. **Customer-visible name:** "Six-Domain Trait Profile" (`frameworks.js:62`); result page title "HEXACO" / "6-Factor Personality Model" (`HexacoResults.jsx:32-33`); factor-detail page uses "HEXACO" throughout (`HexacoFactorDetail.jsx`). Test page tag: "Ashton & Lee (hexaco.org)" (`HexacoTest.jsx:123`).
2. **Internal ID / route:** `id: 'hexaco'`; test `HexacoTest` → result `HexacoResults`; factor detail `HexacoFactorDetail`; types `HexacoTypes`. Entity: `HexacoResult`.
3. **Question-bank file & item count:** `src/components/test/hexacoQuestionsData.jsx`. **60 items** (10 per domain × 6 domains); all 60 used each session.
4. **Claimed source of questions/items:** File header `hexacoQuestionsData.jsx:1-15`: "HEXACO Trait Profile — Blueprint-aligned questions" / "Source: Lee & Ashton, hexaco.org — Scale Descriptions (hexaco.org/scaledescriptions)" / "Wording: original statements aligned to official facet high/low descriptions." / "No HEXACO-PI-R items reproduced." On-page tag (`HexacoTest.jsx:123`): "Ashton & Lee (hexaco.org)".
5. **Claimed source of scoring / labels / type mapping:** `assessmentScoring.js` (`scoreBigFiveAssessment`, reused). Domain/facet names (H/E/X/A/C/O and 24 facets) follow the official HEXACO structure attributed to Lee & Ashton. No norms cited.
6. **Claimed source of result/report text:** `HexacoResults.jsx` (original descriptions; asserts "0.85+ test-retest reliability" at line 27 — a psychometric claim about HEXACO). `HexacoFactorDetail.jsx` (lines 9-65) — original wording describing each official HEXACO factor ("Honesty-Humility is the factor that distinguishes HEXACO from Big Five…"). The factor/facet descriptions are paraphrases of the official HEXACO scale descriptions.
7. **Repository references to protected third-party names:**
   - Comment: `hexacoQuestionsData.jsx:2,14,15` — "Lee & Ashton, hexaco.org", "aligned to official facet high/low descriptions", "No HEXACO-PI-R items reproduced".
   - Public UI: `HexacoTest.jsx:123`; `HexacoResults.jsx:25,27,32`; `HexacoFactorDetail.jsx:9,10,32,43,54,65,94,110,131,142,167,191`; `HexacoTypes.jsx`.
   - Internal: `frameworks.js:61-72`; `aiCoachActive.js:31`; `profileInsights.js:77-87`; `TestHistory.jsx:17,68-71`; `AllTypes.jsx:12`; `Test.jsx:24`; `MyTypes.jsx:69-75`; `TestSummaryTable.jsx:12`; `DimensionCards.jsx:54-55,192`; `GenericScaleResults.jsx:22`; AI prompts `aiCoach/entry.ts:18,43,44`; `aiActionStudio/entry.ts:34`; `generatePersonalityReport/entry.ts:27-29`; `personality_assistant.jsonc:4`.
8. **Rights-claim statements:**
   - "Blueprint-aligned questions" (`hexacoQuestionsData.jsx:1`).
   - "aligned to official facet high/low descriptions" (`hexacoQuestionsData.jsx:14`).
   - "No HEXACO-PI-R items reproduced" (`hexacoQuestionsData.jsx:15`).
   - "0.85+ test-retest reliability" (`HexacoResults.jsx:27`).
9. **Contradictions:**
   - "aligned to **official** facet high/low descriptions" directly derives the item *themes* from the official HEXACO-PI-R scale descriptions (a copyrighted instrument, though freely available for research), while claiming "No HEXACO-PI-R items reproduced." Wording may be original but the structure/facet themes are an unlicensed derivation.
   - "0.85+ test-retest reliability" is stated as fact about the result without a citation; this is an unverified psychometric claim about this product's implementation.
10. **Evidence files/paths:** `src/components/test/hexacoQuestionsData.jsx`; `src/utils/assessmentScoring.js`; `src/pages/HexacoTest.jsx`; `src/pages/HexacoResults.jsx`; `src/pages/HexacoFactorDetail.jsx`; `src/pages/HexacoTypes.jsx`; `src/utils/frameworks.js`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** The HEXACO-PI-R instrument is copyrighted by Lee & Ashton (free for research, not free for unlicensed commercial use). No license or permission is documented. The result-text reliability claim is unverified.
12. **Unresolved questions:**
   - Is commercial use of the HEXACO facet structure and paraphrased official descriptions permitted without a license from the authors?
   - Must the "0.85+ test-retest reliability" claim be removed or sourced?

---

## Assessment 5 — Detailed Trait Profile (internal: `16pf`)

1. **Customer-visible name:** "Detailed Trait Profile" (`frameworks.js:76`); result page title "16-Factor Traits" / "Detailed Educational Trait Profile" (`SixteenpfResults.jsx:35-36`); description "16 everyday trait scales" (`frameworks.js:83`).
2. **Internal ID / route:** `id: '16pf'`; test `SixteenpfTest` → result `SixteenpfResults`; types `SixteenpfTypes`; factor detail `SixteenpfFactorDetail`. Entity: `SixteenpfResult`.
3. **Question-bank file & item count:** `src/components/test/sixteenpfQuestionsData.jsx`. **48 items** (3 per factor × 16 factors A,B,C,E,F,G,H,I,L,M,N,O,Q1,Q2,Q3,Q4); all 48 used each session.
4. **Claimed source of questions/items:** File header `sixteenpfQuestionsData.jsx:1-25`: "16PF-Style Personality Profile — Blueprint-aligned questions" / "Source: Cattell, H. E. P., & Mead, A. D. in The SAGE Handbook of Personality Theory and Assessment; Pearson Assessments (pearsonassessments.com) — official 16PF Fifth Edition factor structure" / "Naming per blueprint: 'Cattell-style 16-factor profile' — not claiming official 16PF." No on-page source tag was found in `SixteenpfTest.jsx` above the standard tags (no HEXACO/gold-standard style attribution).
5. **Claimed source of scoring / labels / type mapping:** `assessmentScoring.js` (`scoreBigFiveAssessment`, reused). 16 factor names + bipolar anchors (e.g. A "Reserved↔Warm", Q4 "Relaxed↔Tense") defined in `sixteenpfQuestionsData.jsx:27-44` and `SixteenpfResults.jsx:6-11`, explicitly following "official 16PF Fifth Edition factor structure."
6. **Claimed source of result/report text:** `SixteenpfResults.jsx` — original descriptive insights; explicitly self-labels "This original assessment summarizes your responses across 16 everyday trait scales for educational self-reflection." (line 41). However, the **factor names and anchors are the official 16PF factor labels** (Reserved/Warm, Concrete/Abstract, etc.) sourced from Pearson/Cattell.
7. **Repository references to protected third-party names:**
   - Comment: `sixteenpfQuestionsData.jsx:1,3,25` — "16PF-Style", "Cattell, H. E. P., & Mead, A. D.", "Pearson Assessments (pearsonassessments.com) — official 16PF Fifth Edition factor structure", "not claiming official 16PF".
   - Internal: `frameworks.js:6,75-86`; `aiCoachActive.js:33`; `TestHistory.jsx:19,80-83`; `AllTypes.jsx:13`; `Test.jsx:25,35`; `MyTypes.jsx`; `TestSummaryTable.jsx:14`; `DimensionCards.jsx:83`; `TestPreviewModal.jsx:41`; AI prompts; `personality_assistant.jsonc:4` ("16PF-style").
8. **Rights-claim statements:**
   - "Blueprint-aligned questions" (`sixteenpfQuestionsData.jsx:1`).
   - "not claiming official 16PF" (`sixteenpfQuestionsData.jsx:25`).
   - "This original assessment…" (`SixteenpfResults.jsx:41`).
9. **Contradictions:**
   - The header simultaneously cites "**official** 16PF Fifth Edition factor structure" from "Pearson Assessments" and claims "not claiming official 16PF." The factor *names and bipolar anchors* are reproduced from the official 16PF instrument. 16PF is a registered trademark of Pearson; reproducing the official factor labels without a license is a rights issue the "not claiming official 16PF" disclaimer does not resolve.
   - The result page calls itself "original" while the 16 factor labels are the official Pearson/Cattell labels.
10. **Evidence files/paths:** `src/components/test/sixteenpfQuestionsData.jsx`; `src/utils/assessmentScoring.js`; `src/pages/SixteenpfResults.jsx`; `src/pages/SixteenpfTest.jsx`; `src/pages/SixteenpfTypes.jsx`; `src/pages/SixteenpfFactorDetail.jsx`; `src/utils/frameworks.js`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** The 16PF factor names/anchors are the official, trademarked Pearson instrument labels; no license or permission is documented.
12. **Unresolved questions:**
   - Is reproduction of the official 16PF factor names and bipolar anchors permitted without a Pearson license, or must the labels be renamed and the "official 16PF Fifth Edition factor structure" comment removed?

---

## Assessment 6 — Workplace Traits Profile (internal: `hpi`)

1. **Customer-visible name:** "Workplace Traits Profile" (`frameworks.js:90`). Result page title: **"Workplace Personality Inventory"** / "Seven Everyday Work Tendencies" (`HpiResults.jsx:34-35`). Test page (`HpiTest.jsx`) carries a disclaimer. **Note: `frameworks.js:98` describes it as "an original Pansophy reflection."**
2. **Internal ID / route:** `id: 'hpi'`; test `HpiTest` → result `HpiResults`; types `HpiTypes`; type detail `HpiTypeDetail`. Entity: `HpiResult`.
3. **Question-bank file & item count:** `src/components/test/hpiQuestionsData.jsx`. **56 items** (8 per scale × 7 scales: ADJ, AMB, SOC, INT, PRU, INQ, LEA); all 56 used each session.
4. **Claimed source of questions/items:** File header `hpiQuestionsData.jsx:1-21`: "HPI Workplace Bright-Side Personality Profile — Blueprint-aligned questions" / "Source: Hogan Assessments (hoganassessments.com) — official scale descriptions + Hogan Subscale Interpretive Guide (41-subscale structure documented in official guide)" / "All wording is original — no official HPI items reproduced." Lists all 7 scales and 41 subscale names verbatim from the official Hogan guide.
5. **Claimed source of scoring / labels / type mapping:** `assessmentScoring.js` (`scoreBigFiveAssessment`, reused). Scale names (Adjustment, Ambition, Sociability, Interpersonal Sensitivity, Prudence, Inquisitiveness, Learning Approach) and 41 subscale names follow the official Hogan structure.
6. **Claimed source of result/report text:** `HpiResults.jsx` — explicitly states (line 25, 40): "The Workplace Personality Inventory is an **original, independent** educational reflection by Pansophy. **It is not the HPI or Hogan Personality Inventory, and Pansophy is not affiliated with or authorized by Hogan Assessment Systems. These results are not validated for hiring, promotion, or employment decisions.**" `HpiTest.jsx:111` repeats the disclaimer. Result text is original, but the 7 scale names and 41 subscale theme labels are the official Hogan labels.
7. **Repository references to protected third-party names:**
   - Comment: `hpiQuestionsData.jsx:2,3,5,21` — "Hogan Assessments (hoganassessments.com)", "Hogan Subscale Interpretive Guide", "official Hogan guide", "no official HPI items reproduced".
   - Public UI: `HpiResults.jsx:25,40`; `HpiTest.jsx:111`; `HpiTypes.jsx:43`.
   - Internal: `frameworks.js:6,89-99`; `aiCoachActive.js`; `TestHistory.jsx`; `AllTypes.jsx`; `Test.jsx`; `MyTypes.jsx`; `TestSummaryTable.jsx`; `DimensionCards.jsx`; AI prompts; `personality_assistant.jsonc:4` ("HPI-style").
8. **Rights-claim statements:**
   - "original, independent educational reflection … not the HPI or Hogan Personality Inventory … not affiliated with or authorized by Hogan Assessment Systems" (`HpiResults.jsx:25,40`; `HpiTest.jsx:111`).
   - "All wording is original — no official HPI items reproduced" (`hpiQuestionsData.jsx:21`).
   - "Blueprint-aligned questions" / "official scale descriptions" (`hpiQuestionsData.jsx:1,2`).
   - "not validated for hiring, promotion, or employment decisions" (`HpiResults.jsx:25,29,40`; `HpiTest.jsx:111`).
9. **Contradictions:**
   - The result page claims it is "original, independent" and "not the HPI," but the question bank derives the **7 scale names and all 41 subscale names directly from Hogan's official Subscale Interpretive Guide** ("official Hogan guide"). HPI is a registered trademark of Hogan Assessment Systems. The non-affiliation disclaimer is good-faith but does not license the reproduced structure/labels.
   - "Blueprint-aligned … official scale descriptions" vs. "original" — the structure is an unlicensed derivation of a trademarked instrument.
10. **Evidence files/paths:** `src/components/test/hpiQuestionsData.jsx`; `src/utils/assessmentScoring.js`; `src/pages/HpiResults.jsx`; `src/pages/HpiTest.jsx`; `src/pages/HpiTypes.jsx`; `src/pages/HpiTypeDetail.jsx`; `src/utils/frameworks.js`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** Explicit non-affiliation disclaimers exist (the strongest of any assessment here), but the 7 scale names and 41 subscale labels are reproduced from Hogan's official guide with no documented license or permission. HPI/Hogan are trademarks.
12. **Unresolved questions:**
   - Is reproduction of the 7 HPI scale names and 41 subscale labels permissible without a Hogan license, or must they be replaced with original labels?
   - Is the name "Workplace Personality Inventory" sufficiently distinct from "Hogan Personality Inventory"?

---

## Assessment 7 — Four Communication Styles (internal: `disc`)

1. **Customer-visible name:** "Four Communication Styles" (`frameworks.js:104`); result page title "DISC" / "4 Behavioral Styles Assessment" (`DiscResults.jsx:36-37`). Test page: "Based on the research of William Moulton Marston — 4 behavioral styles" (`DiscTest.jsx:111`); tag "Marston's DISC Model" (`DiscTest.jsx:122`).
2. **Internal ID / route:** `id: 'disc'`; test `DiscTest` → result `DiscResults`; types `DiscTypes`; type detail `DiscTypeDetail`. Entity: `DiscResult`.
3. **Question-bank file & item count:** `src/components/test/discQuestionsData.jsx`. **60 items** (15 per style × 4 styles D/I/S/C); all 60 used each session.
4. **Claimed source of questions/items:** File header `discQuestionsData.jsx:1-14`: "DISC-Style Behavioral Profile — Blueprint-aligned questions" / "Source: Marston (1928) 'Emotions of Normal People' + Everything DiSC historical model" / "Marston's original terms: Dominance · Inducement (Influence) · Submission (Steadiness) · Compliance". On-page tag (`DiscTest.jsx:122`): "Marston's DISC Model".
5. **Claimed source of scoring / labels / type mapping:** `assessmentScoring.js` (`scoreDiscAssessment`) — original algorithm. Style names follow the DISC four-style model.
6. **Claimed source of result/report text:** `DiscResults.jsx` — original `styleDescriptions` (lines 8-13) for D/I/S/C. Original insights. Description: "DISC measures four behavioral dimensions…" (line 42). Insight: "DISC is widely used for team building, communication training, and leadership development" (line 31).
7. **Repository references to protected third-party names:**
   - Comment: `discQuestionsData.jsx:2,5` — "Marston (1928) 'Emotions of Normal People'", "Everything DiSC historical model".
   - Public UI: `DiscTest.jsx:111,122` — "William Moulton Marston", "Marston's DISC Model"; `DiscResults.jsx:36`; `frameworks.js:103-114`.
   - Internal: `aiCoachActive.js`; `profileInsights.js`; `TestHistory.jsx:16`; `AllTypes.jsx`; `Test.jsx`; `MyTypes.jsx`; `TestSummaryTable.jsx`; `DimensionCards.jsx`; AI prompts `aiCoach/entry.ts:17,41,42`; `aiActionStudio/entry.ts:33`; `generatePersonalityReport/entry.ts:21-24`; `personality_assistant.jsonc:4`.
8. **Rights-claim statements:**
   - "Blueprint-aligned questions" / "per blueprint" (`discQuestionsData.jsx:1,6,13`).
   - "Source: Marston (1928) 'Emotions of Normal People'" (`discQuestionsData.jsx:2`) — Marston's 1928 work is in the public domain.
   - "Everything DiSC historical model" (`discQuestionsData.jsx:2`) — **Everything DiSC is a registered trademark of John Wiley & Sons** (proprietary), not public domain.
9. **Contradictions:**
   - The bank cites both a **public-domain** source (Marston 1928) and a **trademarked proprietary** source ("Everything DiSC"). The four-letter DISC labels and style names are widely used, but "Everything DiSC" is a Wiley trademark and referencing it as a model source for a commercial product is a rights/trademark concern that public-domain Marston does not cure.
   - No explicit non-affiliation disclaimer exists for DISC (unlike HPI/MMPI) although "DISC" generic is widely used.
10. **Evidence files/paths:** `src/components/test/discQuestionsData.jsx`; `src/utils/assessmentScoring.js`; `src/pages/DiscResults.jsx`; `src/pages/DiscTest.jsx`; `src/pages/DiscTypes.jsx`; `src/pages/DiscTypeDetail.jsx`; `src/utils/frameworks.js`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** The underlying Marston (1928) theory is public domain, but the bank explicitly references the trademarked "Everything DiSC" (Wiley) model with no license. Generic DISC is widely used but the proprietary reference must be resolved.
12. **Unresolved questions:**
   - Must "Everything DiSC historical model" be removed from the source comment and replaced with only the public-domain Marston citation?
   - Is generic "DISC" safe to use commercially, or must a non-proprietary label be adopted?

---

## Assessment 8 — Wellbeing Self-Reflection (internal: `mmpi`)

1. **Customer-visible name:** "Wellbeing Self-Reflection" (`frameworks.js:118`). Result page title: **"Personality Patterns Inventory"** / "Independent Educational Reflection" (`MmpiResults.jsx:35-36`). `WellbeingTypes.jsx:46`: "An original, independent Pansophy inventory across 10 wellbeing areas… It is not the MMPI or a clinical screen." Test page (`MmpiTest.jsx:114`): "This assessment is an original Pansophy reflection. It is not the MMPI or the Minnesota Multiphasic Personality Inventory, Pansophy is not affiliated with the University of Minnesota Press…"
2. **Internal ID / route:** `id: 'mmpi'`; test `MmpiTest` → result `MmpiResults`; types `WellbeingTypes`; type detail `WellbeingTypeDetail`. Entity: `MmpiResult`. **Note:** the internal id, entity name, and route all retain the trademarked "MMPI" abbreviation.
3. **Question-bank file & item count:** `src/components/test/mmpiQuestionsData.jsx`. **60 items** (6 per scale × 10 scales); all 60 used each session.
4. **Claimed source of questions/items:** File header `mmpiQuestionsData.jsx:1-22`: "Wellbeing Screening Profile — Blueprint-aligned questions" / "Source: Seligman's PERMA theory (University of Pennsylvania Positive Psychology Center); PERMA-Profiler structure: Butler & Kern (2016), International Journal of Wellbeing; MMPI-inspired clinical scale structure for additional wellbeing dimensions" / "This is a general wellbeing and personality screening tool for self-awareness. It is NOT a clinical diagnostic instrument." On-page tags (`MmpiTest.jsx:131`): "Wellbeing reflection", "Original questions".
5. **Claimed source of scoring / labels / type mapping:** `MmpiTest.jsx` (inline scoring) + `assessmentScoring.js`. Scale names (`mmpiScaleNames`, lines 24-35): Hs "Somatic Concern", D "Emotional Wellbeing", Hy "Social Ease", Pd "Social Nonconformity", Mf "Aesthetic Sensitivity", Pa "Interpersonal Sensitivity", Pt "Anxiety", Sc "Unconventionality", Ma "Energy & Activation", Si "Social Introversion". **The scale abbreviations (Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si) are the standard MMPI clinical scale abbreviations** (the MMPI is a trademark of the University of Minnesota Press). `WellbeingTypeDetail.jsx:47` notes "This scale originally measured gender-role orientation…" referring to the Mf scale's historical MMPI meaning.
6. **Claimed source of result/report text:** `MmpiResults.jsx` — explicitly (line 26, 41): "The Personality Patterns Inventory is an **original, independent, non-clinical** educational reflection by Pansophy. **It is not the MMPI or the Minnesota Multiphasic Personality Inventory, and Pansophy is not affiliated with or authorized by the University of Minnesota Press.** Results are for personal reflection only and are not a clinical diagnosis or psychological screen." Original insight text.
7. **Repository references to protected third-party names:**
   - Comment: `mmpiQuestionsData.jsx:2-4,9` — "Seligman's PERMA theory", "University of Pennsylvania Positive Psychology Center", "PERMA-Profiler: Butler & Kern (2016)", "MMPI-inspired clinical scale structure".
   - Public UI: `MmpiResults.jsx:26,41`; `MmpiTest.jsx:114`; `WellbeingTypes.jsx:46`; `WellbeingTypeDetail.jsx:236`.
   - Internal: `frameworks.js:6,117-127`; `aiCoachActive.js:34`; `TestHistory.jsx:20,86-89,129-131`; `AllTypes.jsx`; `Test.jsx`; `MyTypes.jsx`; `CompareScores.jsx:103`; AI prompts; `personality_assistant.jsonc:4`.
8. **Rights-claim statements:**
   - "original, independent, non-clinical educational reflection … not the MMPI or the Minnesota Multiphasic Personality Inventory … not affiliated with the University of Minnesota Press" (`MmpiResults.jsx:26,41`; `MmpiTest.jsx:114`; `WellbeingTypes.jsx:46`).
   - "Original questions" / "Wellbeing reflection" (`MmpiTest.jsx:131`).
   - "Blueprint-aligned questions" (`mmpiQuestionsData.jsx:1`).
   - "MMPI-inspired clinical scale structure" (`mmpiQuestionsData.jsx:4`).
9. **Contradictions:**
   - The result/test pages disclaim any connection to the MMPI, but the question bank explicitly says "MMPI-inspired clinical scale structure," the **10 scale abbreviations are the MMPI clinical-scale abbreviations**, and the **internal id/entity/route are all named `mmpi`**. The disclaimers say "not the MMPI" while the code backbone is built on the MMPI scale structure. The PERMA-Profiler (Butler & Kern 2016) is an open-access instrument, but the MMPI scale-name derivation is from a trademarked/proprietary clinical instrument.
10. **Evidence files/paths:** `src/components/test/mmpiQuestionsData.jsx`; `src/pages/MmpiTest.jsx`; `src/pages/MmpiResults.jsx`; `src/pages/WellbeingTypes.jsx`; `src/pages/WellbeingTypeDetail.jsx`; `src/utils/frameworks.js`.
11. **Status:** **UNVERIFIED — DO NOT SELL.** Strong non-affiliation/non-diagnostic disclaimers exist, but the 10 scale abbreviations and the "MMPI-inspired" structure derive from a trademarked clinical instrument; the PERMA portion references an open-access instrument. No license is documented for the MMPI-derived scale structure.
12. **Unresolved questions:**
   - Must the MMPI scale abbreviations (Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si) and all `mmpi`-named internals be renamed to de-identify from the trademarked MMPI?
   - Is the PERMA-Profiler (Butler & Kern) structure used within its permitted open-access terms for a commercial product?

---

## Cross-cutting evidence

### Internal product-wide disclaimers (apply to all assessments)
- `src/utils/frameworks.js:5-9` (comment): "Protected third-party instrument names (MBTI, Myers–Briggs, Enneagram, Riso–Hudson, NEO PI-R, HEXACO, 16PF, Cattell, Hogan/HPI, DISC, Marston, MMPI, Personality Patterns Inventory) are NOT used in any public-facing label here."
- `src/utils/frameworks.js:14-15` (`METHODOLOGY_DISCLAIMER`): "Our assessments are independently developed and informed by publicly available research in personality psychology. Pansophy is not affiliated with, endorsed by, or equivalent to any proprietary third-party assessment. These tools are intended for education and self-reflection—not clinical diagnosis or professional psychological evaluation."
- `src/pages/Terms.jsx:20`: "Pansophy provides original, self-guided educational assessments inspired by widely known type, trait, motivation, workplace, behavior, and wellbeing frameworks."
- `src/pages/Terms.jsx:75`: "All original site design, questions, explanations, and platform implementation are the property of Vibhav Thoota or its licensors. Referenced framework names and trademarks belong to their respective owners. Pansophy is an independent educational product and is not affiliated with or endorsed by those owners."
- `src/pages/TermsOfUse.jsx:64`: "All content, design, questions, reports, and code within Personality Prism are owned by or licensed to us. References to general personality concepts do not imply affiliation with any assessment publisher."
- `src/pages/HelpCenter.jsx:32`: "Pansophy draws on established personality concepts, but its specific questions, scoring, and reports have **not yet been independently psychometrically validated**."
- `base44/agents/personality_assistant.jsonc:4` (agent instructions): explicitly forbids claiming scientific validation; lists all assessments; says "These are educational Pansophy experiences, not official clinical or diagnostic instruments."

### Scoring code
- `src/utils/assessmentScoring.js` is original computational code throughout. No external scoring algorithm, norms table, or threshold source is cited. The tie/inconclusive guards are the product's own safeguards. The *dimension/factor scale names* passed into these functions, however, come from the third-party-derivative question-bank files (see per-assessment sections).

### AI prompts
- `base44/functions/aiCoach/entry.ts`, `base44/functions/aiActionStudio/entry.ts`, `base44/functions/generatePersonalityReport/entry.ts`, `base44/agents/personality_coach.jsonc`, `base44/agents/personality_assistant.jsonc`: prompts reference framework labels ("16-Type", "Enneagram", "Big Five (OCEAN)", "DISC", "HEXACO", "Workplace Traits", "16-Factor Traits", "Wellbeing Check-In", "MBTI-style", "16PF-style", "HPI-style"). Prompts instruct grounded, non-diagnostic, non-inventing behavior. The labels themselves do not reproduce third-party item text, but the `personality_assistant.jsonc` explicitly names the proprietary frameworks in its instructions.

---

## Protected-term search results (grouped)

Search run with `grep -rniE` across `src base44 tests scripts index.html README.md`. Full raw output captured in the working memory during compilation (33 terms with hits). Grouped by surface below.

### A. Public-facing (customer-visible) surfaces
| Term | Files |
|---|---|
| MBTI | `MBTITest.jsx:131-132`, `Types.jsx:84`, `NavigationTracker.jsx:10`, `HelpCenter.jsx:33`, `CompareScores.jsx:13`, `TermsOfUse.jsx:42`, `AICoach.jsx:13,474`, `TestSummaryTable.jsx:8`, `generatePDF.jsx:25,30`, `AllTypes.jsx:9`, `Test.jsx:21`, `Layout.jsx:285`, `FrameworksGrid.jsx:8`, `TypeCardsSection.jsx:9` |
| Myers & Briggs | `MBTITest.jsx:132` ("Based on the research of Myers & Briggs"), `MyTypes.jsx:28` |
| Enneagram Institute / Riso-Hudson | `EnneagramTest.jsx:128,139` |
| NEO PI-R | `BigFiveTest.jsx:135` ("Costa & McCrae NEO PI-R research methodology") |
| IPIP / BFI-2 | `BigFiveTest.jsx:138` ("IPIP Public Domain", "BFI-2 Framework") |
| Costa & McCrae | `BigFiveTest.jsx:123` |
| HEXACO / Ashton & Lee / hexaco.org | `HexacoTest.jsx:123`, `HexacoResults.jsx:25,27,32`, `HexacoFactorDetail.jsx` (many), `HexacoTypes.jsx` |
| 16PF / Cattell | (no public-facing literal "16PF" found; "Detailed Trait Profile" used; `Test.jsx:25`) |
| Hogan / HPI / hoganassessments | `HpiResults.jsx:25,40`, `HpiTest.jsx:111`, `HpiTypes.jsx:43` (disclaimer form only) |
| DISC / Everything DiSC / Marston | `DiscTest.jsx:111,122`, `DiscResults.jsx:36` |
| MMPI / Minnesota Multiphasic / University of Minnesota Press | `MmpiResults.jsx:26,41`, `MmpiTest.jsx:114`, `WellbeingTypes.jsx:46` (disclaimer form) |
| PERMA / Seligman / Butler & Kern / UPenn | (no public-facing literal; internal only — see B) |
| "gold standard" | `BigFiveResults.jsx:75`, `BigFiveTypes.jsx:38` |
| "scientifically validated" | `HelpCenter.jsx:32` (states NOT validated) |
| "licensed" | `Terms.jsx:21` ("licensed professional"), `WellbeingTypeDetail.jsx:236`, `TermsOfUse.jsx:64` ("owned by or licensed to us") — none instrument-specific |
| "original" | `MBTITest.jsx:143`, `HpiResults.jsx:25,40`, `MmpiResults.jsx:26,41`, `WellbeingTypes.jsx:46`, `MmpiTest.jsx:114`, `Terms.jsx:20,75`, `SixteenpfResults.jsx:41` |

### B. Internal (code/data, not shown to end users)
| Term | Files |
|---|---|
| MBTI / mbti | `frameworks.js:5,19,29`, `aiCoachActive.js:25-27`, `profileInsights.js:63-84`, `assessmentScoring.js:20,24`, `TestHistory.jsx`, `Profile.jsx`, `AllTypes.jsx`, `MyTypes.jsx`, `Test.jsx`, `TypeDetail.jsx`, `pages.config.js`, `TestPreviewModal.jsx`, `personalityData.jsx:1`, `QuestionExplanations.jsx:2`, `QuestionAnalysisHelper.jsx`, `QuestionAnalysis.jsx:153`, `CoachingChat.jsx:64`, AI functions, entity `TestResult` |
| HEXACO | `frameworks.js:61-72`, `aiCoachActive.js:31`, `profileInsights.js`, `TestHistory.jsx`, `AllTypes.jsx`, `Test.jsx`, `MyTypes.jsx`, `TestSummaryTable.jsx`, `DimensionCards.jsx`, `GenericScaleResults.jsx:22`, AI functions, entity `HexacoResult` |
| 16PF / Cattell / Pearson | `sixteenpfQuestionsData.jsx:1-25`, `frameworks.js`, `aiCoachActive.js:33`, `TestHistory.jsx`, `AllTypes.jsx`, `Test.jsx`, `DimensionCards.jsx:83`, `TestPreviewModal.jsx:41`, AI functions |
| Hogan / HPI | `hpiQuestionsData.jsx`, `frameworks.js`, AI functions, `TestHistory.jsx`, `AllTypes.jsx`, `Test.jsx`, `MyTypes.jsx`, `TestSummaryTable.jsx`, `DimensionCards.jsx` |
| Everything DiSC | (internal comment only: `discQuestionsData.jsx:2`) |
| MMPI | `mmpiQuestionsData.jsx`, `frameworks.js`, `aiCoachActive.js:34`, `TestHistory.jsx`, `AllTypes.jsx`, `Test.jsx`, `MyTypes.jsx`, `CompareScores.jsx:103`, entity `MmpiResult` |
| PERMA / Seligman / Butler & Kern / UPenn | `mmpiQuestionsData.jsx:2-4` only |
| NEO PI-R / Costa & McCrae | `frameworks.js:6` (comment), `BigFiveTest.jsx` (public) |
| "blueprint" | every question-bank file header (8 files) |
| "aligned to" | `hexacoQuestionsData.jsx:14`, `mmpiQuestionsData.jsx:9,50,60,97,116` |
| "official" | `questionsData.jsx:2,8`, `enneagramQuestionsData.jsx:2`, `hpiQuestionsData.jsx:2,3,5`, `hexacoQuestionsData.jsx:14`, `sixteenpfQuestionsData.jsx:3,25`, `Terms.jsx:115`, `Privacy.jsx:116` |

### C. Comments (source-claim headers, not rendered)
All 8 question-bank files (`*_QuestionsData.jsx`) carry a "Blueprint-aligned questions" + "Source: <third-party>" header. Detailed quotes are in each per-assessment section above (field 4).

### D. Tests / scripts
- `tests/featureRegression.test.js`: references `mbti_results`, `MBTITest.jsx`, `mbti_test_progress` (lines 50,68,111,231-240,328); `hexaco_results`, `HexacoTest.jsx`, `hexaco_test_progress` (53,71,113); `mmpi_results`, `MmpiResults.jsx` (57,75); routes incl. `HexacoTest`, `MmpiResults`; asserts "visible product naming no longer calls MBTI the 16 Types Test" (231) and `MBTI-style Personality Test` (240). These tests enforce the *renaming* policy but do not validate rights in items/scoring/text.
- `tests/assessmentScoring.test.js`: `scoreMbtiAssessment` (7,10,17,26,33).
- `tests/profileInsights.test.js`: `mbti`, `hexaco` fixtures (13,15).
- `tests/authRoutes.test.js`, `tests/accountPrivacy.test.js`: reference routes incl. `HexacoTest`, `MmpiResults` (51,76).
- `scripts/release-preflight.mjs`, `scripts/validate-source.mjs`: environment/payment preflight; no assessment-content licensing checks.

---

## Summary status table

| # | Customer name | Internal ID | Items | Primary rights concern | Status |
|---|---|---|---|---|---|
| 1 | Four Preferences Profile | mbti | 60 | MBTI trademark + type descriptions resemble 16Personalities.com (`personalityData.jsx`) | **UNVERIFIED — DO NOT SELL** |
| 2 | Nine Motivation Patterns | enneagram | 99 | Riso-Hudson type names/taglines reproduced in results w/o license | **UNVERIFIED — DO NOT SELL** |
| 3 | Big Five Trait Profile | bigfive | 100 | IPIP (public domain OK) but BFI-2 facet structure + "NEO PI-R" attribution + "gold standard" claim | **UNVERIFIED — DO NOT SELL** |
| 4 | Six-Domain Trait Profile | hexaco | 60 | HEXACO-PI-R (copyrighted) facet-structure derivation + reliability claim | **UNVERIFIED — DO NOT SELL** |
| 5 | Detailed Trait Profile | 16pf | 48 | Official 16PF (Pearson trademark) factor names/anchors reproduced | **UNVERIFIED — DO NOT SELL** |
| 6 | Workplace Traits Profile | hpi | 56 | HPI/Hogan (trademark) 7 scales + 41 subscale labels from official guide | **UNVERIFIED — DO NOT SELL** |
| 7 | Four Communication Styles | disc | 60 | Marston 1928 (public domain) but "Everything DiSC" (Wiley trademark) referenced | **UNVERIFIED — DO NOT SELL** |
| 8 | Wellbeing Self-Reflection | mmpi | 60 | MMPI (trademark) scale abbreviations + "MMPI-inspired" structure; PERMA portion open-access | **UNVERIFIED — DO NOT SELL** |

**No assessment in the repository is DOCUMENTED LICENSED.** No assessment is cleanly DOCUMENTED PUBLIC DOMAIN end-to-end (only portions: IPIP framework, Marston 1928 theory, PERMA-Profiler open-access). **All eight are UNVERIFIED — DO NOT SELL** pending human legal/content review.

---

## Mandatory human checkpoint (Prompt 6)

**STOP. Do not publish. Do not let automation mark this checkpoint complete.**

The repository owner must decide, with qualified legal/content advice where appropriate, for **each** of the eight assessments above, whether it is:
- **original** (and the third-party-derivative comments/structure/labels must be removed), or
- **licensed** (and a license must be obtained and documented — no license exists today), or
- **documented public-domain content** (presently only portions qualify: IPIP, Marston 1928, PERMA-Profiler open-access), or
- **must be removed from sale** until one of the above is established.

Specific items requiring a human decision (consolidated):
1. `src/components/test/personalityData.jsx` — provenance of the 16 type names/taglines/careers/famous-people (resemblance to 16Personalities.com). **Highest priority.**
2. `src/pages/EnneagramResults.jsx` `TYPE_DATA` — license/permission for Riso-Hudson type names and taglines.
3. Big Five — resolve the BFI-2 facet-structure derivation and the mismatched "NEO PI-R" test-page attribution; soften "gold standard."
4. HEXACO — commercial license for the official facet structure and the "0.85+ reliability" claim.
5. 16PF — permission for the official Pearson factor names/anchors.
6. HPI — permission for Hogan's 7 scale names + 41 subscale labels (disclaimers already present but do not license).
7. DISC — remove "Everything DiSC" (Wiley trademark) reference; confirm generic DISC use.
8. MMPI/Wellbeing — rename MMPI-derived scale abbreviations and all `mmpi` internals; confirm PERMA-Profiler open-access terms for commercial use.

## Files inspected

**Question banks:** `src/components/test/questionsData.jsx`, `enneagramQuestionsData.jsx`, `bigFiveQuestionsData.jsx`, `hexacoQuestionsData.jsx`, `sixteenpfQuestionsData.jsx`, `hpiQuestionsData.jsx`, `discQuestionsData.jsx`, `mmpiQuestionsData.jsx`, `personalityData.jsx`, `cognitiveFunctionsData.jsx` (referenced), `QuestionExplanations.jsx`, `QuestionAnalysisHelper.jsx`.

**Scoring & insights:** `src/utils/assessmentScoring.js`, `src/utils/profileInsights.js`, `src/utils/aiCoachActive.js`, `src/utils/frameworks.js`.

**Test pages:** `src/pages/MBTITest.jsx`, `EnneagramTest.jsx`, `BigFiveTest.jsx`, `HexacoTest.jsx`, `SixteenpfTest.jsx`, `HpiTest.jsx`, `DiscTest.jsx`, `MmpiTest.jsx`.

**Result pages:** `src/pages/Results.jsx`, `EnneagramResults.jsx`, `BigFiveResults.jsx`, `HexacoResults.jsx`, `SixteenpfResults.jsx`, `HpiResults.jsx`, `DiscResults.jsx`, `MmpiResults.jsx`.

**Type/detail pages:** `src/pages/Types.jsx`, `TypeDetail.jsx`, `EnneagramTypes.jsx`, `EnneagramTypeDetail.jsx`, `BigFiveTypes.jsx`, `BigFiveTraitDetail.jsx`, `HexacoTypes.jsx`, `HexacoFactorDetail.jsx`, `SixteenpfTypes.jsx`, `SixteenpfFactorDetail.jsx`, `HpiTypes.jsx`, `HpiTypeDetail.jsx`, `DiscTypes.jsx`, `DiscTypeDetail.jsx`, `WellbeingTypes.jsx`, `WellbeingTypeDetail.jsx`.

**Hub/compare/history/profile:** `src/pages/AllTypes.jsx`, `Test.jsx`, `TestHistory.jsx`, `MyTypes.jsx`, `Profile.jsx`, `CompareScores.jsx`, `TestPreviewModal.jsx`, `QuestionAnalysis.jsx`, `AICoach.jsx`, `AICoach.jsx` (CoachingChat), `AIActionStudio.jsx`.

**AI prompts/agents:** `base44/functions/aiCoach/entry.ts`, `base44/functions/aiActionStudio/entry.ts`, `base44/functions/generatePersonalityReport/entry.ts`, `base44/agents/personality_coach.jsonc`, `base44/agents/personality_assistant.jsonc`.

**Legal/help/SEO:** `src/pages/Terms.jsx`, `TermsOfUse.jsx`, `Privacy.jsx`, `PrivacyPolicy.jsx`, `HelpCenter.jsx`, `Pricing.jsx`, `PaymentInfo.jsx`, `src/lib/NavigationTracker.jsx`, `index.html`.

**Shared/result components:** `src/components/results/GenericScaleResults.jsx`, `DimensionCards.jsx`, `SummaryProfile.jsx`, `TestSummaryTable.jsx`, `generatePDF.jsx`, `TraitBreakdown.jsx`, `StrengthsWeaknesses.jsx`, `CareerSection.jsx`, `FamousPeople.jsx`, `CompatibilitySection.jsx`, `AIInsights.jsx`, `ReflectionPrompts.jsx`.

**Routing/config/entities:** `src/App.jsx`, `src/pages.config.js`, `src/Layout.jsx`, `base44/entities/*Result.jsonc`, `base44/entities/ConversationSession.jsonc`, `base44/entities/UserProfile.jsonc`.

**Tests:** `tests/featureRegression.test.js`, `assessmentScoring.test.js`, `profileInsights.test.js`, `authRoutes.test.js`, `accountPrivacy.test.js`.

**Scripts:** `scripts/release-preflight.mjs`, `scripts/validate-source.mjs`.

**Repo-wide protected-term grep** (MBTI, Myers-Briggs, Myers & Briggs, Enneagram Institute, Riso-Hudson, RHETI, NEO PI-R, NEO-PI, IPIP, BFI, Soto, HEXACO, Lee & Ashton, hexaco.org, 16PF, Cattell, Pearson, Hogan, hoganassessments, Everything DiSC, Marston, MMPI, PERMA, Seligman, Butler & Kern, original, licensed, validated, public domain, research-based, official, blueprint, adapted from, aligned to, scientifically, gold standard) run across `src base44 tests scripts`.