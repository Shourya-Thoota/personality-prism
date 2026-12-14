# Remaining Public-Copy Claims Inventory — Personality by Pansophy

**Status:** EVIDENCE INVENTORY FOR HUMAN LEGAL/CONTENT REVIEW. NOT PUBLISHED.
**Task origin:** Prompt 6 — Make the public-branding test honest and inventory every remaining claim.
**Companion artifacts:**
- `tests/publicBranding.test.js` — expanded guard over the complete customer-visible surface set (Prompt 6). Hard-fails on `HARD_PROHIBITED` and out-of-disclaimer `PROTECTED_NAMES`. This register documents the remaining items the guard **intentionally leaves to a human decision** — it does NOT hard-fail on them, because they cannot be resolved by copy edits alone (see rules below).
- `ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md` — per-assessment rights evidence (all eight assessments: `UNVERIFIED — DO NOT SELL`).

**Do not publish.** No rights clearance is asserted here. Renaming a framework does **not** resolve copyright, trademark, item-bank, scale-structure, or result-text concerns.

## Legend
- **Category:** `marketing` (product-positioning copy) · `attribution` (crediting a researcher/institute) · `methodology` (how the instrument works / is validated / was built) · `disclaimer` (legal/non-affiliation/non-clinical statement).
- **Test coverage:** which assertion in `tests/publicBranding.test.js` currently watches this surface.

---

## A. Coined product names that mimic proprietary instrument names

These are Pansophy-coined *product* names (not third-party names). The Guard does NOT hard-prohibit them by design — but each structurally resembles a trademarked proprietary instrument, so a human must decide whether to keep or rename before any sale.

| # | Term | File · line | Rendered context | Route / surface | Category | Test coverage | Decision |
|---|---|---|---|---|---|---|---|
| A1 | "Personality Patterns Inventory" | `src/pages/WellbeingTypes.jsx:21,44` | `document.title = 'Personality Patterns Inventory Scales…'`; `title="Personality Patterns Inventory Scales"` (heading) | `/WellbeingTypes` (types-list for `mmpi`) | marketing | Guard requires the register to list this term (Test M) — no hard-prohibit | `HUMAN_DECISION_REQUIRED` — name mimics "MMPI / Minnesota Multiphasic Personality Inventory". The non-affiliation disclaimer (`"It is not the MMPI or a clinical screen."`) does not by itself license the trade-dress resemblance. |
| A2 | "Workplace Personality Inventory" | `src/pages/HpiTypes.jsx:18,41`; `src/components/TestPreviewModal.jsx:50` | `document.title = 'Workplace Personality Inventory…'`; `title="Workplace Personality Inventory"` (heading); `name: 'Workplace Personality Inventory'` (preview modal) | `/HpiTypes`; test preview modal; inconsistent vs frameworks.js public name "Workplace Traits Profile" | marketing | Guard requires listing (Test M) — no hard-prohibit | `HUMAN_DECISION_REQUIRED` — name mimics "HPI / Hogan Personality Inventory". Disclaimer ("Not the HPI or a hiring tool.") does not license dress resemblance. Also inconsistent with the approved public card name "Workplace Traits Profile" (`src/utils/frameworks.js:90`, `src/pages/Test.jsx`). |

---

## B. Internal compatibility identifiers (NOT rendered, deliberately NOT asserted)

Stable internal IDs, route keys, entity names, storage keys, function names, and persisted discriminators are deliberately kept OUT of public-copy assertions (Prompt 6 req 3). The Guard's internal-id stability test ("internal compatibility identifiers are preserved…", Test L) asserts these remain unchanged so a branding task cannot accidentally rename them. Each still embeds a protected acronym, which is a rights concern independent of customer copy.

| # | Identifier class | Examples | Files | Decision |
|---|---|---|---|---|
| B1 | Internal assessment id fields | `id: 'mbti'`, `id: 'mmpi'`, `id: 'hpi'`, `id: '16pf'`, `id: 'hexaco'`, `id: 'disc'`, `id: 'bigfive'`, `id: 'enneagram'` | `src/utils/frameworks.js` | `HUMAN_DECISION_REQUIRED` — keeping `mbti`/`mmpi`/`hpi`/`16pf` as stable ids does not confer rights to the underlying structure; a separate rights decision is required before sale. |
| B2 | Route keys | `testPage: 'MBTITest'`, `'MmpiTest'`, `'HpiTest'`, `'SixteenpfTest'`, `'HexacoTest'`, `'DiscTest'`, `'BigFiveTest'`, `'EnneagramTest'` | `src/utils/frameworks.js`, `src/App.jsx`, `src/pages.config.js` | `HUMAN_DECISION_REQUIRED` — route slugs embed trademarked acronyms; renaming slugs is a deep-link/saved-progress migration that does not on its own resolve rights. |
| B3 | Entity names | `TestResult` (mbti), `MmpiResult`, `HpiResult`, `SixteenpfResult`, `HexacoResult`, `DiscResult`, `BigFiveResult`, `EnneagramResult` | `base44/entities/*.jsonc` | `HUMAN_DECISION_REQUIRED` — entity names embed trademarked acronyms; persisted records depend on them. |
| B4 | Storage / progress keys | `mbti_test_progress`, `mbti_results`, `mmpi_results`, `hpi_results`, `16pf_results`, etc. | `src/pages/Test.jsx`, `src/pages/MBTITest.jsx`, `src/pages/MmpiTest.jsx`, … | `HUMAN_DECISION_REQUIRED` — saved-progress continuity depends on these keys. |
| B5 | Backend function names | `generatePersonalityReport`, `aiCoach`, `aiActionStudio`, `reconcileUnlock`, … | `base44/functions/*/entry.ts` | `HUMAN_DECISION_REQUIRED` — function names are stable integration surfaces. |

---

## C. Approved non-affiliation / non-clinical disclaimers (human-approved exact wording)

These are the *only* places a protected third-party name may appear. The Guard asserts each block verbatim (Test A) and masks it before scanning for leaked marketing use (Test C). Per Prompt 6 req 5/6, a non-affiliation disclaimer does **not** by itself license the reproduced scale structure, item themes, or result text — so each remains a HUMAN_DECISION regardless of its disclaimer.

| # | Protected name(s) in block | File · line | Disclaimer wording (exact) | Route / surface | Category | Test coverage | Decision |
|---|---|---|---|---|---|---|---|
| C1 | Myers-Briggs, official | `src/pages/Types.jsx:78` | "…Each is a Pansophy self-reflection profile — not an official Myers-Briggs result." | `/Types` (16 profiles browse) | disclaimer | Test A presence + Test C mask | `HUMAN_DECISION_REQUIRED` — disclaimer does not license the four-letter type structure or `personalityData.jsx` provenance (see D2). |
| C2 | HPI, Hogan Personality Inventory, Hogan Assessment Systems | `src/pages/HpiResults.jsx:25` | "…It is not the HPI or Hogan Personality Inventory, and Pansophy is not affiliated with or authorized by Hogan Assessment Systems. These results are not validated for hiring, promotion, or employment decisions." | `/HpiResults` | disclaimer | Test A + Test C + Test J (non-hiring) | `HUMAN_DECISION_REQUIRED` — does not license Hogan's 7 scale names or 41 subscale labels (see D6). |
| C3 | HPI, Hogan Assessment Systems | `src/pages/HpiResults.jsx:40` | "Pansophy is not affiliated with the HPI or Hogan Assessment Systems; results are not validated for hiring, promotion, or employment decisions." | `/HpiResults` (description) | disclaimer | Test A + Test C + Test J | `HUMAN_DECISION_REQUIRED` |
| C4 | HPI, Hogan Personality Inventory, Hogan Assessment Systems | `src/pages/HpiTest.jsx:111` | "…It is not the HPI or Hogan Personality Inventory, Pansophy is not affiliated with Hogan Assessment Systems, and these results are not validated for hiring, promotion, or employment decisions." | `/HpiTest` | disclaimer | Test A + Test C + Test J | `HUMAN_DECISION_REQUIRED` |
| C5 | HPI | `src/pages/HpiTypes.jsx:43` | "An original, independent Pansophy inventory reflecting how you may approach work and collaboration. Not the HPI or a hiring tool." | `/HpiTypes` | disclaimer (also carries "original" methodology claim) | Test A + Test C | `HUMAN_DECISION_REQUIRED` — the embedded "original, independent Pansophy inventory" authorship claim is itself unverified (see E2). |
| C6 | MMPI, Minnesota Multiphasic Personality Inventory, University of Minnesota Press | `src/pages/MmpiResults.jsx:26` | "…It is not the MMPI or the Minnesota Multiphasic Personality Inventory, and Pansophy is not affiliated with or authorized by the University of Minnesota Press. Results are for personal reflection only and are not a clinical diagnosis or psychological screen." | `/MmpiResults` | disclaimer | Test A + Test C + Test I (non-clinical, non-crisis) | `HUMAN_DECISION_REQUIRED` — does not license the MMPI scale abbreviation structure (see D8). |
| C7 | MMPI | `src/pages/MmpiResults.jsx:41` | "Pansophy is not affiliated with the MMPI or any proprietary instrument; this is not a clinical screen or diagnosis." | `/MmpiResults` (description) | disclaimer | Test A + Test C + Test I | `HUMAN_DECISION_REQUIRED` |
| C8 | MMPI, Minnesota Multiphasic Personality Inventory, University of Minnesota Press | `src/pages/MmpiTest.jsx:114` | "…It is not the MMPI or the Minnesota Multiphasic Personality Inventory, Pansophy is not affiliated with the University of Minnesota Press…" (continues with non-clinical / non-crisis-service labels) | `/MmpiTest` | disclaimer | Test A + Test C + Test I | `HUMAN_DECISION_REQUIRED` |
| C9 | MMPI | `src/pages/WellbeingTypes.jsx:46` | "An original, independent Pansophy inventory across 10 wellbeing areas for self-reflection. It is not the MMPI or a clinical screen." | `/WellbeingTypes` | disclaimer (also carries "original" authorship claim) | Test A + Test C | `HUMAN_DECISION_REQUIRED` — embedded "original" claim unverified (E2). |

---

## D. Item-bank, scale-structure, and result-text derivations (NOT rewritten per req 6/7)

These are NOT touched by Prompt 6. They live in source-data / result-text files that Prompt 6 req 7 explicitly forbids rewriting here. Each requires a documented legal/content decision before any sale. Mirrors `ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md`.

| # | File · symbol | Rendered context | Route / surface | Category | Test coverage | Decision |
|---|---|---|---|---|---|---|
| D1 | `src/components/test/questionsData.jsx` (header + 60 items) | not directly rendered (header comments); 60 four-letter-pair items render via `/MBTITest` | `/MBTITest`, `/Results`, `/Types` (via `personalityData.jsx`) | methodology | Guard does not scan question-bank comments (req 3). | `HUMAN_DECISION_REQUIRED` — MBTI four-preference-pair structure is an unlicensed derivation of a trademarked framework. |
| D2 | `src/components/test/personalityData.jsx` (16 profiles: names, taglines, descriptions, careers, famousPeople, cognitiveFunctions) | type name + tagline + strengths/weaknesses/careers/famousPeople render on `/Results`, `/Types`, `/TypeDetail`, PDF | `/Results`, `/Types`, `/TypeDetail`, PDF report | attribution/methodology | Guard scans rendered pages that consume it but does not assert provenance | `HUMAN_DECISION_REQUIRED` — **highest priority**; names/taglines closely resemble 16Personalities.com (a copyrighted third-party site), no documented license. |
| D3 | `src/components/test/enneagramQuestionsData.jsx` (header + 99 items) + `src/pages/EnneagramResults.jsx` `TYPE_DATA` (lines 11-21) | Riso-Hudson type names/taglines + descriptions render on `/EnneagramResults`, `/EnneagramTypeDetail` | `/EnneagramTest`, `/EnneagramResults`, `/EnneagramTypes`, `/EnneagramTypeDetail` | attribution/methodology | Guard enforces no marketing "Riso-Hudson"/"Enneagram Institute" elsewhere (Hard) | `HUMAN_DECISION_REQUIRED` — Riso-Hudson type names/taglines reproduced with no license/permission documented. |
| D4 | `src/components/test/bigFiveQuestionsData.jsx` (IPIP + BFI-2 facet-structure) + facet labels in `BigFiveResults.jsx`/`BigFiveTraitDetail.jsx` | rendered on `/BigFiveTest`, `/BigFiveResults`, `/BigFiveTypes`, `/BigFiveTraitDetail` | trait pages | methodology | Guard hard-bans "NEO PI-R"/"IPIP Public Domain"/"BFI-2"/"gold standard"/"Costa & McCrae" (Hard) | `HUMAN_DECISION_REQUIRED` — IPIP public-domain base is OK; BFI-2 (Soto & John 2017) facet-structure derivation is not licensed. The "Based on Costa & McCrae NEO PI-R" attribution on the test page was already removed. |
| D5 | `src/components/test/hexacoQuestionsData.jsx` + `src/pages/HexacoFactorDetail.jsx` (factor/facet paraphrases of official HEXACO scale descriptions) | rendered on `/HexacoTest`, `/HexacoResults`, `/HexacoTypes`, `/HexacoFactorDetail` | trait pages | methodology | Guard hard-bans "hexaco.org"/"Ashton & Lee"/"0.85+ test-retest reliability" (Hard) | `HUMAN_DECISION_REQUIRED` — HEXACO-PI-R is copyrighted (Lee & Ashton); facet-structure paraphrase and the prior "0.85+" reliability claim require a license or removal. Reliability claim already removed from rendered copy. |
| D6 | `src/components/test/sixteenpfQuestionsData.jsx` + `src/pages/SixteenpfResults.jsx:6-11` + `SixteenpfFactorDetail.jsx` 16 factor labels and bipolar anchors | rendered on `/SixteenpfTest`, `/SixteenpfResults`, `/SixteenpfTypes`, `/SixteenpfFactorDetail` | trait pages | methodology | Guard hard-bans "Cattell" (Hard) | `HUMAN_DECISION_REQUIRED` — official 16PF (Pearson trademark) factor names and bipolar anchors reproduced; "not claiming official 16PF" disclaimer does not license them. |
| D7 | `src/components/test/hpiQuestionsData.jsx` (7 scale names + 41 subscale labels verbatim from Hogan official guide) + `src/pages/HpiTypeDetail.jsx` | rendered on `/HpiTest`, `/HpiResults`, `/HpiTypes`, `/HpiTypeDetail` | trait pages | methodology | Guard masks disclaimer usage; hard-prohibits marketing use of "Hogan …" (Protected, C2-C5) | `HUMAN_DECISION_REQUIRED` — reproduced Hogan 7 scales + 41 subscale labels; non-affiliation disclaimer present but does not license labels. |
| D8 | `src/components/test/discQuestionsData.jsx` (comment cites "Everything DiSC historical model", a Wiley trademark) + `/DiscTest`/`/DiscResults` style descriptions | style names D/I/S/C render; comment not rendered | `/DiscTest`, `/DiscResults`, `/DiscTypes`, `/DiscTypeDetail` | methodology | Guard hard-bans "Everything DiSC"/"Marston's DISC"/"William Marston" (Hard) | `HUMAN_DECISION_REQUIRED` — Wiley-trademark reference lives only in a source comment, but the four-style model and "DISC" generic use require rights confirmation (Marston 1928 theory is public domain). |
| D9 | `src/components/test/mmpiQuestionsData.jsx` + `src/pages/WellbeingTypes.jsx:7-17` (10 scale abbreviations Hs/D/Hy/Pd/Mf/Pa/Pt/Sc/Ma/Si and clinical scale names) + `MmpiResults.jsx` | rendered on `/MmpiTest`, `/MmpiResults`, `/WellbeingTypes`, `/WellbeingTypeDetail` | wellbeing pages | methodology | Guard masks MMPI disclaimer usage; hard-prohibits bare marketing use (Protected, C6-C9) | `HUMAN_DECISION_REQUIRED` — 10 MMPI clinical scale abbreviations and "MMPI-inspired" structure derive from a trademarked clinical instrument; PERMA-Profiler portion (Butler & Kern 2016) is open-access and must be confirmed for commercial use. |

---

## E. "Original" / unsourced authorship claims still in legal & disclaimer copy

Per Prompt 6 req 5 the unambiguously-unsupported validation terms have been removed ("gold standard", "scientifically validated" outside HelpCenter, "0.85+ reliability", named-research attribution in marketing, "MBTI-style" / "IPIP Public Domain" / "BFI-2 Framework" product tags). The remaining "original" authorship statements below are not enumerated for removal by req 5 and live in legal/disclaimer text this task is not authorized to rewrite. They are flagged for review.

| # | File · line | Rendered context | Route / surface | Category | Test coverage | Decision |
|---|---|---|---|---|---|---|
| E1 | `src/pages/Terms.jsx:20` | "Pansophy provides original, self-guided educational assessments inspired by widely known type, trait, motivation, workplace, behavior, and wellbeing frameworks." | `/Terms` | disclaimer (legal IP claim) | Guard does not assert | `HUMAN_DECISION_REQUIRED` — "original" claim covers all assessments; since several are unlicensed structural derivations (see D), the breadth of "original" should be reviewed. |
| E2 | `src/pages/HpiTypes.jsx:43`, `src/pages/WellbeingTypes.jsx:46` | "An original, independent Pansophy inventory…" (inside the approved non-affiliation blocks C5/C9) | `/HpiTypes`, `/WellbeingTypes` | disclaimer/methodology | Test A (presence) + Test C (mask) | `HUMAN_DECISION_REQUIRED` — embedded "original" authorship claim inside an approved disclaimer does not cure the underlying Hogan/MMPI structural derivation (D7/D9). |
| E3 | `src/pages/Terms.jsx:75` | "All original site design, questions, explanations, and platform implementation are the property of Pansophy LLC or its licensors. Referenced framework names and trademarks belong to their respective owners…" | `/Terms` | disclaimer (IP/trademark acknowledgement) | Guard does not assert | `HUMAN_DECISION_REQUIRED` — broad "original questions" claim spans assessments whose item themes/facet structure are unlicensed derivations (D). |
| E4 | `src/pages/SixteenpfResults.jsx:41` | "This original assessment summarizes your responses across 16 everyday trait scales for educational self-reflection." | `/SixteenpfResults` | result text (per req 7, NOT rewritten here) | Guard scans the page for hard-prohibited phrases only | `HUMAN_DECISION_REQUIRED` — "original assessment" claim while factor names are the official Pearson 16PF labels (D6). |
| E5 | `src/pages/HelpCenter.jsx:32` | "Are the Pansophy tests scientifically validated? … not yet been independently psychometrically validated." | `/HelpCenter` | methodology (HONEST negation) | Test D (must keep negation, bans positive use elsewhere) | **OK — kept honest by design.** No further action; documented for traceability. |

---

## F. Surfaces confirmed clean by the expanded guard (no further inventory action)

The following previously-flagged surfaces have already been swept and confirmed clean by the Prompt-6 guard; listed for traceability so reviewers know the guard is honest, not silent:
- "gold standard of personality science" — `src/pages/BigFiveResults.jsx`, `src/pages/BigFiveTypes.jsx` (removed in a prior sweep; Test B hard-prevents reintroduction).
- "0.85+ test-retest reliability" — `src/pages/HexacoResults.jsx` (removed; Test B prevents reintroduction).
- Test-page research-attribution subtitles — `src/pages/MBTITest.jsx`, `EnneagramTest.jsx`, `BigFiveTest.jsx`, `HexacoTest.jsx`, `DiscTest.jsx`, `MmpiTest.jsx`, `HpiTest.jsx` subtitles "Based on the research of …" / "Costa & McCrae NEO PI-R" / "Marston's DISC Model" / "Ashton & Lee (hexaco.org)" (removed; Test B hard-prevents reintroduction).
- `src/pages/MyTypes.jsx` eyebrows "Based on Myers & Briggs / Riso & Hudson / Costa & McCrae / Ashton & Lee / William Marston / Raymond Cattell" and "Original Pansophy reflection" (removed this Prompt; replaced with neutral "Educational …" eyebrows).
- `src/components/profile/BigFiveProfileSection.jsx:50` "Based on the research of Costa & McCrae" (removed this Prompt; → "Educational five-factor reflection").
- `base44/agents/personality_assistant.jsonc` "MBTI-style/16PF-style/HPI-style…" (removed this Prompt; → approved public product names).
- `base44/functions/aiActionStudio/entry.ts:30` `['MBTI-style preferences', …]` LLM label (removed this Prompt; → "Four Preferences").
- "scientifically validated" is retained ONLY as a Help-Center honest negation (Test D).

---

## G. Guard hard-fail boundary (what the test will fail on)

`tests/publicBranding.test.js` now hard-fails (build fails) if any of the following appears in the customer-visible surface set:
1. `HARD_PROHIBITED` claims (Test B) — attribution phrases ("MBTI-style", "Based on the research of", Riso-Hudson, Enneagram Institute, NEO PI-R, Costa & McCrae, Ashton & Lee, William Marston, Marston's DISC, Everything DiSC, hexaco.org, Cattell), validation claims ("gold standard", "test-retest reliability", "0.85+"), and source/authorship claims ("IPIP Public Domain", "BFI-2", "Human-crafted questions", "Original Pansophy questions", "Original Pansophy reflection", "Blueprint-aligned", "aligned to official").
2. `PROTECTED_NAMES` outside their exact `APPROVED_DISCLAIMER_BLOCKS` (Test C) — Myers-Briggs / Myers & Briggs, bare uppercase MBTI, Hogan Personality Inventory, Hogan Assessment, Minnesota Multiphasic Personality Inventory, University of Minnesota Press, bare uppercase HPI, bare uppercase MMPI.
3. Any missing or loosened exact non-affiliation disclaimer (Test A), missing honest Help-Center negation (Test D), missing approved public names (`Test.jsx` — Test E), missing methodology disclaimer surfaces (Test F), bad SEO metadata (Test G), MBTI-as-official framing or PDF (Test H), missing Wellbeing non-clinical labels (Test I), missing Workplace non-hiring labels (Test J), AI-Coach abbreviation slip (Test K), renamed internal IDs (Test L), or removal of this register (Test M).

## H. Items the guard deliberately does NOT hard-fail (human gate, documented above)
- Coined product-name trade-dress resemblance (A1, A2).
- Internal IDs / routes / entities / storage keys / function names that embed protected acronyms (B1–B5).
- Reproduced third-party item-bank structure, scale labels, and result text (D1–D9).
- "Original" authorship statements in legal / result copy (E1–E4).

**These require a HUMAN_DECISION.** They block the `SALES_ENABLED` decision in the rights inventory (`ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md`); they are surfaced here so reviewers cannot forget them, and they are intentionally NOT silenced by the automated guard (Prompt 6 req 9).