# Google Play Release Checklist

This Android release is a **consumption-only build**. A signed-in user may use
tests or AI access already linked to their account. The Play build must not
initiate a sale, upgrade, or renewal, or direct a user to buy digital access
elsewhere.

### Requested future Play Billing model (not active in this build)

- Website checkout remains **$1 one-time** for all tests and **$2.99/month** for
  tests plus AI, using Stripe or PayPal.
- The proposed Play Billing products are **$2 one-time** for all tests and
  **$3.99/month** for tests plus AI.
- Do not show “save on our website,” a web price comparison, or an external
  purchase link inside the Play app until Pansophy is enrolled in an applicable
  Google program for that user and market and its required APIs, disclosures,
  transaction reporting, and service fees are implemented.
- Base44's current consumption-only wrapper does not provide the native Play
  Billing purchase bridge or server purchase-token verification needed to
  activate these products safely.

## 1. Block web checkout in the Android build (code + AAB)

- [ ] Build the Google Play JavaScript bundle with **`npm run build:play`**.
  That wrapper runs the release preflight with `--target=play` and forces
  `VITE_GOOGLE_PLAY_BUILD=true` for the Vite build. Never ship the output of a
  plain `npm run build` to Play — that is the website bundle and web checkout
  stays reachable inside it. The variable is compile-time configuration; do not
  place it in a URL or browser storage.
- [ ] Confirm the flag was actually inlined before uploading: the built bundle
  should contain `"true".toLowerCase()==="true"` next to the purchases-
  unavailable message. The web bundle shows `"".toLowerCase()==="true"`.
- [ ] If Base44 loads remotely hosted JavaScript instead of bundling it into the
  AAB, inject one native signal **before the first application script runs**:
  - a supported JavaScript bridge (`PansophyNative`, `PansophyAndroid`,
    `AndroidBridge`, `ReactNativeWebView`, or Capacitor); or
  - the custom user-agent token `PansophyGooglePlay/1`.
- [ ] Do not use `?mobile_app=1`, cookies, or `localStorage` to distinguish the
  Play build. A user or navigation can change those values.
- [ ] Treat the standard Android WebView `wv` user-agent marker and a Trusted Web
  Activity `android-app://` referrer as fallback signals, not the only release
  configuration.
- [ ] Install the signed AAB through a Play testing track and verify that
  `/Pricing`, locked tests, AI Coach paywalls, test-preview gates, free-trial
  gates, and billing settings show no prices, Stripe/PayPal buttons, external
  purchase links, browser purchase instructions, upgrade CTA, or browser
  checkout return/capture flow.
- [ ] Verify the neutral message is used everywhere: “Purchases aren't available
  in this app build; sign in to use access already linked to your account.”
- [ ] With a free account, attempts to invoke hidden payment handlers must make
  no checkout backend request. With a previously entitled account, tests and AI
  access must restore from the server after sign-in.
- [ ] Regression-test the normal website in desktop and mobile browsers: web
  Stripe/PayPal checkout must remain available there.

Google permits a consumption-only app to let users access content bought
elsewhere, but digital purchases offered in a Play-distributed app generally must
use Google Play Billing. See the [Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738)
and [Play Billing policy overview](https://support.google.com/googleplay/android-developer/answer/10281818).

### Implemented code safeguards to re-verify after deployment

- [x] The direct `/PaymentInfo` route returns only the neutral notice in a Play build,
  and both payment handlers independently fail closed.
- [x] Native-visible Terms, Privacy, Help Center, Test, Pricing, test-preview,
  paywall, and Billing states avoid prices, provider names, and purchase steering.
- [x] Payment verification now checks authenticated account ownership, exact product,
  exact amount/currency, and provider metadata before granting an entitlement.
- [ ] Confirm these source changes are deployed before the AAB is generated, then
  repeat the installed-build tests above. Source review is not an AAB test.
- [ ] If Base44 cannot guarantee an immutable build flag, injected bridge, or
  custom user-agent before app JavaScript runs, **do not submit this wrapper**.

## 2. Android build and Play Console

- [ ] Upload an Android App Bundle (`.aab`), configure Play App Signing, and keep
  the upload key backed up. Follow [App Bundle](https://developer.android.com/guide/app-bundle)
  and [Play App Signing](https://developer.android.com/studio/publish/app-signing#app-signing-google-play).
- [ ] Target Android 16 / API 36 now so the release does not become ineligible on
  August 31, 2026. Confirm the final requirement shown in Play Console. See
  [target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878).
- [ ] If the wrapper includes native libraries, verify 16 KB page-size support.
  See [16 KB page sizes](https://developer.android.com/guide/practices/page-sizes).
- [ ] Use a unique application ID, production icon/name, semantic version name,
  increasing version code, HTTPS-only traffic, release signing, and no debug
  logging or test credentials.
- [ ] Complete the required closed test if this is a personal developer account
  created after November 13, 2023: at least 12 opted-in testers for 14 continuous
  days, followed by the production-access application. See [testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465).

## 3. Account, privacy, and data declarations

- [x] Source implementation now cancels recurring billing, deletes associated
  custom data, and deletes the authentication identity last without claiming
  success after a partial failure.
- [ ] Deploy and verify that deletion actually removes a fresh account and every
  associated record in Base44; source review alone cannot prove runtime support.
- [ ] Add the required public web account-deletion URL in Play Console. See
  [account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111).
- [ ] Publish a stable HTTPS privacy-policy URL that names the app/developer,
  explains collection, use, sharing, security, retention/deletion, AI-provider
  processing, and provides a privacy contact. It must be readable without login.
- [ ] Complete Data safety from observed behavior of the production AAB and every
  SDK—not from assumptions. Include assessment responses/results, account data,
  chat content, journal content, diagnostics, and payment metadata where
  applicable. See [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469).
- [ ] Request only permissions required by a live feature and provide an in-context
  explanation before runtime permission prompts. Remove unused sensitive or
  restricted permissions. See [permissions policy](https://support.google.com/googleplay/android-developer/answer/9888170).

## 4. Personality, wellbeing, and AI content

- [ ] Present personality/wellbeing output as informational self-reflection—not a
  diagnosis, clinical assessment, treatment, medical advice, employment decision,
  or scientifically validated result unless that exact claim is substantiated.
- [ ] Remove or substantiate all “clinical,” “validated,” “science-backed,” and
  similar claims in the app and store listing. Do not imply official affiliation
  with trademarked assessment publishers.
- [x] The AI Coach is identified as AI, states its limits, and provides a
  visible in-app report/flag control for harmful or inappropriate generated
  content. Backend prompts include crisis routing and prohibit presenting the
  coach as a therapist.
- [ ] Deploy and device-test reporting, moderation intake, crisis responses, and
  provider failures. See [AI-generated content policy](https://support.google.com/googleplay/android-developer/answer/13985936).
- [ ] Complete the Health apps declaration. Assess the wellbeing feature against
  Google's health-feature categories, declare it accurately, and ensure the
  privacy policy and store listing match its non-clinical scope. See [Health
  Content and Services](https://support.google.com/googleplay/android-developer/answer/16679511).

## 5. Listing, rating, review, and web-wrapper quality

- [ ] Complete Target audience and content for an adult-only (18+) product, and
  ensure the listing, screenshots, onboarding, and visual treatment do not target
  children.
- [ ] Complete the IARC content-rating questionnaire honestly, including user
  chat/forum content and AI content. See [content ratings](https://support.google.com/googleplay/android-developer/answer/9859655).
- [ ] Use only accurate screenshots, features, pricing context, audience, and
  claims. Do not imply that digital access can be purchased in the Play app or
  direct users elsewhere to buy it. Provide a support email and required
  privacy-policy link; do not use unverifiable superlatives or misleading
  metadata. See [store listing and promotion policy](https://support.google.com/googleplay/android-developer/answer/9898842).
- [ ] Produce the final 512×512 Play icon, 1024×500 feature graphic, and accurate
  phone/tablet screenshots from the signed release build. The repository's SVG
  Pansophy mark is a source asset, not a complete Play listing asset set.
- [ ] Provide App access review credentials and instructions for a free account
  and a pre-entitled tests + AI account. Make all non-public areas reviewable.
- [ ] Verify the app offers durable app-like value beyond a thin website shell:
  Android back navigation, deep links, offline/error states, file downloads,
  keyboard handling, safe areas, session persistence, and no browser chrome or
  broken external windows. See [minimum functionality](https://support.google.com/googleplay/android-developer/answer/9898783).
- [ ] If ads are later added, declare them in Play Console, label them clearly,
  avoid disruptive/interstitial behavior, and ensure the ad SDK/data disclosures
  comply with policy. See [Ads policy](https://support.google.com/googleplay/android-developer/answer/9857753).
- [ ] Run the pre-launch report, fix crashes/ANRs/accessibility/security warnings,
  test on phones and tablets, and verify sign-in plus entitlement restoration on a
  Play-installed release build before production rollout.
