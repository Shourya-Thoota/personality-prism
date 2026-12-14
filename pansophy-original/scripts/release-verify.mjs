// Single mandatory `npm run release:verify` orchestrator.
//
// Runs every release gate as a separate stage first (so per-stage results are
// always visible) and then runs the complete fail-fast chained command
// (`npm run release:chain`) to preserve the original shell `&&` behaviour.
// Every command, exit code, parsed pass/fail count, the working-tree git
// commit/branch/upstream, and the local ISO date are taken from actual command
// output and the working-tree git state — nothing is hand-edited.
//
// Deployed browser testing, payment-provider sandbox testing, the live
// Base44 security scan, and Google Play packaging are intentionally NOT
// executed here; they are listed in the report under "Incomplete deployed /
// human checks". The report explicitly states the build target as
// "WEB APPLICATION ONLY — NOT GOOGLE PLAY-READY" when no Android project is
// present in the repository.
//
// Secret values are NEVER printed. The source/config validator that runs as
// the `source` stage scans project source for secret patterns; this script only
// records the failure count emitted by that command.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORT_PATH = path.join(root, 'FEATURE_QA_REPORT.md');
const STAGE_TIMEOUT_MS = 5 * 60 * 1000;
const rightsInventoryPath = path.join(root, 'ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md');
const rightsInventory = fs.existsSync(rightsInventoryPath)
  ? fs.readFileSync(rightsInventoryPath, 'utf8')
  : '';
const paidLaunchRightsBlocked = /All eight are UNVERIFIED — DO NOT SELL|All eight assessments: `UNVERIFIED — DO NOT SELL`|No assessment in the repository is DOCUMENTED LICENSED/i.test(rightsInventory);

const STAGES = [
  { id: 'lint',      label: 'ESLint source lint',              cmd: ['npm', ['run', 'lint']] },
  { id: 'typecheck', label: 'TypeScript typecheck',            cmd: ['npm', ['run', 'typecheck']] },
  { id: 'test',      label: 'Mocked / unit test suite',        cmd: ['npm', ['run', 'test:scoring']] },
  { id: 'source',    label: 'Source / config validation',     cmd: ['npm', ['run', 'check:source']] },
  { id: 'env',       label: 'Release environment preflight',  cmd: ['npm', ['run', 'release:env']] },
  { id: 'audit',     label: 'Production dependency audit',    cmd: ['npm', ['run', 'audit:release']] },
  { id: 'build',     label: 'Production web build',          cmd: ['npm', ['run', 'build']] },
];

function runCommand(cmd, args) {
  const t0 = Date.now();
  let res;
  try {
    res = spawnSync(cmd, args, {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: STAGE_TIMEOUT_MS,
      shell: process.platform === 'win32',
    });
  } catch (err) {
    return { exit: null, signal: String(err && err.message), stdout: '', stderr: String(err && err.stack || err && err.message), elapsedMs: Date.now() - t0 };
  }
  if (res.error) {
    return { exit: null, signal: String(res.error && res.error.message), stdout: '', stderr: String(res.error && res.error.stack || res.error && res.error.message), elapsedMs: Date.now() - t0 };
  }
  return {
    exit: res.status ?? null,
    signal: res.signal ?? null,
    stdout: String(res.stdout || ''),
    stderr: String(res.stderr || ''),
    elapsedMs: Date.now() - t0,
  };
}

function git(args) {
  if (!fs.existsSync(path.join(root, '.git'))) return '';
  try {
    const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
    return r.status === 0 ? r.stdout.trim() : '';
  } catch {
    return '';
  }
}

// Strip any embedded credentials (user:password@) from a git remote URL so
// the report never leaks a token such as `x-access-token:ghs_...@` that the
// platform may have injected for push access.
function redactUrl(u) {
  if (!u) return u;
  try {
    const parsed = new URL(u);
    if (parsed.username || parsed.password) {
      parsed.username = '';
      parsed.password = '';
      return parsed.toString();
    }
    return u;
  } catch {
    return u;
  }
}

function tail(text, lines) {
  const arr = String(text || '').split(/\r?\n/);
  const filtered = arr.filter((l) => l.length || arr.indexOf(l) === arr.length - 1);
  return filtered.slice(-lines).join('\n');
}

function parseStage(id, r) {
  const out = { pass: r.exit === 0 };
  const combined = `${r.stdout}\n${r.stderr}`;
  if (id === 'test') {
    // Node's spec reporter uses the Unicode info marker (`ℹ tests 248`),
    // while TAP output uses comments (`# tests 248`). Accept both so the
    // generated report never drops real counts merely because stdout is a TTY.
    const count = (label) =>
      (combined.match(new RegExp(`(?:#|ℹ)\\s*${label}\\s+(\\d+)`)) || [])[1] ?? null;
    out.tests = count('tests');
    out.passes = count('pass');
    out.fails = count('fail');
    out.skipped = count('skipped');
    out.cancelled = count('cancelled');
    out.todo = count('todo');
  } else if (id === 'lint') {
    const m = combined.match(/(\d+)\s+problems?\s+\((\d+)\s+errors?,\s+(\d+)\s+warnings?\)/);
    if (m) { out.problems = +m[1]; out.errors = +m[2]; out.warnings = +m[3]; }
    else if (r.exit !== 0) out.errors = ((combined.match(/error/g) || []).length) || 1;
    else { out.problems = 0; out.errors = 0; out.warnings = 0; }
  } else if (id === 'typecheck') {
    out.errors = (combined.match(/error TS\d+:/g) || []).length;
  } else if (id === 'source') {
    const m = combined.match(/Source validation failed \((\d+) issue/);
    out.failures = m ? +m[1] : 0;
  } else if (id === 'env') {
    const m = combined.match(/preflight failed \((\d+) issue/);
    out.failures = m ? +m[1] : 0;
  } else if (id === 'audit') {
    const m = combined.match(/found (\d+) vulnerabilities?/);
    out.vulns = m ? +m[1] : null;
    const detail = combined.match(/\((\d+) low, (\d+) moderate, (\d+) high, (\d+) critical\)/);
    if (detail) { out.low = +detail[1]; out.moderate = +detail[2]; out.high = +detail[3]; out.critical = +detail[4]; }
  } else if (id === 'build') {
    const m = combined.match(/(\d+)\s+modules?\s+transformed/);
    out.modules = m ? +m[1] : null;
  }
  return out;
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
// Do not walk up into an unrelated parent workspace repository. Exported ZIPs
// normally contain no project-local .git metadata; in that case every Git
// field must be reported as unavailable rather than borrowing the host repo.
const hasProjectGit = fs.existsSync(path.join(root, '.git'));
const meta = {
  date: new Date().toISOString(),
  pkgName: pkg.name,
  pkgVersion: pkg.version,
  commit: git(['rev-parse', 'HEAD']) || 'unavailable',
  branch: git(['rev-parse', '--abbrev-ref', 'HEAD']) || 'unavailable',
  upstream: redactUrl(git(['config', '--get', 'remote.origin.url'])) || 'unavailable',
  dirty: hasProjectGit ? !!git(['status', '--porcelain']) : null,
  node: process.versions.node,
};

// Detect the presence of any Android packaging artefact so the report can
// truthfully declare "WEB APPLICATION ONLY" status without fabricating AABs.
function androidArtifacts() {
  const markers = [
    'android/app/build.gradle',
    'android/app/build.gradle.kts',
    'capacitor.config.json',
    'capacitor.config.ts',
    'ionic.config.json',
    'build.gradle',
    'build.gradle.kts',
  ];
  const present = markers.filter((rel) => fs.existsSync(path.join(root, rel)));
  const finds = (function findApk(dir) {
    if (!fs.existsSync(dir)) return [];
    let out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) out = out.concat(findApk(abs));
      else if (/\.(apk|aab|keystore|jks)$/i.test(entry.name)) out.push(path.relative(root, abs));
    }
    return out;
  })(root);
  return { present, finds };
}
const android = androidArtifacts();

// === Per-stage separate runs ==============================================
const stageResults = [];
for (const stage of STAGES) {
  const r = runCommand(stage.cmd[0], stage.cmd[1]);
  stageResults.push({
    id: stage.id,
    label: stage.label,
    cmdLine: `${stage.cmd[0]} ${stage.cmd[1].join(' ')}`,
    raw: r,
    parsed: parseStage(stage.id, r),
  });
}

// === Complete chained fail-fast command ===================================
const chain = runCommand('npm', ['run', 'release:chain']);

const anyStageFailed = stageResults.some((s) => s.raw.exit !== 0);
const overallFailed = anyStageFailed || chain.exit !== 0;

// === Report generation ====================================================
const lines = [];
lines.push('# Personality by Pansophy — Feature QA & Release Readiness Report\n');
lines.push('Generated by `npm run release:verify` (`scripts/release-verify.mjs`) against the working tree. Every count, date, and commit identifier below is taken directly from command output / `git` output — not hand-edited.\n');
lines.push('**Report date (ISO):** ' + meta.date + '  ');
lines.push('**Repository identifier:** ' + meta.pkgName + '@' + meta.pkgVersion + '  ');
lines.push('**Upstream URL:** ' + meta.upstream + '  ');
lines.push('**Branch:** ' + meta.branch + '  ');
lines.push('**Commit SHA:** ' + meta.commit + '  ');
lines.push('**Working tree:** ' + (meta.dirty === null ? 'unavailable (archive has no project-local Git metadata)' : meta.dirty ? 'dirty (uncommitted changes present)' : 'clean') + '  ');
lines.push('**Node version:** ' + meta.node + '\n');

lines.push('## Outcome\n');
lines.push(overallFailed
  ? '**NOT READY — at least one release gate failed.** Do not publish. The failing stage(s) and the chained command below show exactly what is missing or broken.\n'
  : paidLaunchRightsBlocked
    ? '**SAFE-DEPLOY SOURCE GATE PASSED — PAID LAUNCH BLOCKED.** Local source validation, mocked/unit tests, the production web build, sales-disabled environment preflight, and the production dependency audit all succeeded. Keep `SALES_ENABLED` unset or `false`: the repository rights inventory marks all eight bundled assessments `UNVERIFIED — DO NOT SELL`, and the runtime approval allowlist is intentionally empty. Deployed browser and Base44 security checks also remain incomplete.\n'
    : '**Source gate passed locally.** Local source validation, mocked/unit tests, the production web build, environment preflight, and the production dependency audit all succeeded. Deployed browser, payment-sandbox, live Base44 security scan, and Google Play packaging gates remain incomplete (see the "Incomplete deployed / human checks" section).\n');

lines.push('## Stage-by-stage summary\n');
lines.push('| # | Stage | Command | Exit | Elapsed ms | Result |');
lines.push('|---|---|---|---|---|---|');
stageResults.forEach((s, i) => {
  const ok = s.raw.exit === 0;
  lines.push('| ' + (i + 1) + ' | ' + s.label + ' | `' + s.cmdLine + '` | ' + (s.raw.exit ?? 'null') + (s.raw.signal ? ' (' + s.raw.signal + ')' : '') + ' | ' + s.raw.elapsedMs + ' | ' + (ok ? 'PASS' : 'FAIL') + ' |');
});
lines.push('| 8 | Complete chained command (fail-fast) | `npm run release:chain` | ' + (chain.exit ?? 'null') + (chain.signal ? ' (' + chain.signal + ')' : '') + ' | ' + chain.elapsedMs + ' | ' + (chain.exit === 0 ? 'PASS' : 'FAIL') + ' |');
lines.push('');

lines.push('## Detailed per-stage results\n');
stageResults.forEach((s) => {
  lines.push('### ' + (s.raw.exit === 0 ? 'PASS' : 'FAIL') + ' — ' + s.label + ' (`' + s.cmdLine + '`)');
  lines.push('- Exit: ' + (s.raw.exit ?? 'null') + (s.raw.signal ? ' (' + s.raw.signal + ')' : ''));
  lines.push('- Elapsed: ' + s.raw.elapsedMs + ' ms');
  if (s.id === 'test' && s.parsed.tests !== null) {
    lines.push('- Tests: ' + s.parsed.tests + ' — pass ' + s.parsed.passes + ', fail ' + s.parsed.fails + ', skipped ' + s.parsed.skipped + ', cancelled ' + s.parsed.cancelled + ', todo ' + s.parsed.todo);
  }
  if (s.id === 'lint') {
    if (s.parsed.problems !== undefined) {
      lines.push('- Problems: ' + s.parsed.problems + ' (' + s.parsed.errors + ' errors, ' + s.parsed.warnings + ' warnings)');
    } else {
      lines.push('- Problems: not parseable from ESLint output');
    }
  }
  if (s.id === 'typecheck') {
    lines.push('- TypeScript errors: ' + s.parsed.errors);
  }
  if (s.id === 'source') {
    lines.push('- Source/config validation failures: ' + s.parsed.failures);
    lines.push('- Confirmed no embedded secret patterns in project source: ' + (s.parsed.failures === 0 ? 'yes (secret-pattern scan inside `check:source`; secret values are never printed)' : 'no — ' + s.parsed.failures + ' failure(s) reported by `check:source`'));
  }
  if (s.id === 'env') {
    lines.push('- Environment preflight failures: ' + s.parsed.failures);
    lines.push('- Secret values printed by the preflight: 0 (preflight validates presence and prefix only; raw key material is never logged)');
  }
  if (s.id === 'audit') {
    if (s.parsed.vulns !== null) {
      const detail = (s.parsed.high !== undefined)
        ? ' (low ' + s.parsed.low + ', moderate ' + s.parsed.moderate + ', high ' + s.parsed.high + ', critical ' + s.parsed.critical + ')'
        : '';
      lines.push('- Vulnerabilities: ' + s.parsed.vulns + detail);
    } else {
      lines.push('- Vulnerabilities: not parseable from `npm audit` output');
    }
  }
  if (s.id === 'build' && s.parsed.modules !== null) {
    lines.push('- Modules transformed: ' + s.parsed.modules);
  }
  lines.push('');
  lines.push('**stdout (tail 40 lines):**');
  lines.push('```');
  lines.push(tail(s.raw.stdout, 40) || '(empty)');
  lines.push('```');
  if (s.raw.stderr && tail(s.raw.stderr, 30)) {
    lines.push('');
    lines.push('**stderr (tail 30 lines):**');
    lines.push('```');
    lines.push(tail(s.raw.stderr, 30));
    lines.push('```');
  }
  lines.push('');
});

lines.push('### Complete chained command — `npm run release:chain`');
lines.push('- Exit: ' + (chain.exit ?? 'null') + (chain.signal ? ' (' + chain.signal + ')' : ''));
lines.push('- Elapsed: ' + chain.elapsedMs + ' ms');
lines.push('- This preserves the original fail-fast shell `&&` behaviour of `release:verify`. A non-zero exit means the chained shell halted at the first failing stage.');
lines.push('');
lines.push('**stdout (tail 30 lines):**');
lines.push('```');
lines.push(tail(chain.stdout, 30) || '(empty)');
lines.push('```');
if (tail(chain.stderr, 30)) {
  lines.push('');
  lines.push('**stderr (tail 30 lines):**');
  lines.push('```');
  lines.push(tail(chain.stderr, 30));
  lines.push('```');
}
lines.push('');

lines.push('## Check categories');
lines.push('');
lines.push('| Category | Status | Evidence / next step |');
lines.push('|---|---|---|');
const srcStage = stageResults.find((s) => s.id === 'source');
const testStage = stageResults.find((s) => s.id === 'test');
const buildStage = stageResults.find((s) => s.id === 'build');
lines.push('| Source validation | ' + (srcStage.raw.exit === 0 ? 'DONE' : 'FAIL') + ' | `check:source` exit ' + srcStage.raw.exit + '; ' + srcStage.parsed.failures + ' failure(s) |');
lines.push('| Mocked / unit tests | ' + (testStage.raw.exit === 0 ? 'DONE' : 'FAIL') + ' | `test:scoring` exit ' + testStage.raw.exit + '; ' + (testStage.parsed.tests ?? 'n/a') + ' tests (' + (testStage.parsed.passes ?? '?') + ' pass / ' + (testStage.parsed.fails ?? '?') + ' fail) |');
lines.push('| Production build | ' + (buildStage.raw.exit === 0 ? 'DONE' : 'FAIL') + ' | `vite build` exit ' + buildStage.raw.exit + (buildStage.parsed.modules !== null ? '; ' + buildStage.parsed.modules + ' modules transformed' : '') + ' |');
lines.push('| Assessment content rights / paid launch | ' + (paidLaunchRightsBlocked ? 'BLOCKED' : 'REVIEW REQUIRED') + ' | ' + (paidLaunchRightsBlocked ? 'All eight bundled assessments remain `UNVERIFIED — DO NOT SELL`; the server approval allowlist is empty and checkout fails closed' : 'Confirm the repository rights inventory and sale allowlist before enabling commerce') + ' |');
lines.push('| Deployed browser testing | NOT RUN | Requires the deployed Base44 app URL plus a disposable account; execute RELEASE_CHECKLIST.md §5 before publishing |');
lines.push('| Payment-provider sandbox testing | NOT RUN | Requires Stripe/PayPal sandbox credentials, the deployed Base44 app, and a real checkout return + capture round trip; execute RELEASE_CHECKLIST.md §3–§5 before publishing |');
lines.push('| Live Base44 security scanning | NOT RUN | The deployed Base44 Security scan must independently report "Up to date — No issues found" after this commit deploys; execute RELEASE_CHECKLIST.md §1 before publishing |');
lines.push('| No source-embedded secrets | ' + (srcStage.raw.exit === 0 ? 'CONFIRMED' : 'CHECK FAILED') + ' | `check:source` scans project source for Stripe secret, webhook secret, and private-key patterns; no secret values are written into this report |');
if (android.present.length === 0 && android.finds.length === 0) {
  lines.push('| Google Play packaging | NOT POSSIBLE | WEB APPLICATION ONLY — NOT GOOGLE PLAY-READY. The repository contains no Android project, Capacitor configuration, APK, AAB, signing key, or Play Console evidence. Use GOOGLE_PLAY_RELEASE_CHECKLIST.md only when an actual signed AAB exists |');
} else {
  lines.push('| Google Play packaging | INCOMPLETE | Detected ' + android.present.join(', ') + ' and artefacts ' + (android.finds.join(', ') || '(none)') + '. Source review alone cannot satisfy the installed-build test matrix in GOOGLE_PLAY_RELEASE_CHECKLIST.md |');
}
lines.push('');

lines.push('## Incomplete deployed / human checks (do not publish until complete)');
lines.push('');
lines.push('1. **Content rights clearance for paid use**: all eight assessments remain `UNVERIFIED — DO NOT SELL`. Keep `SALES_ENABLED` unset / `false` and the approval allowlist empty until qualified review plus documentary evidence resolves `ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md`.');
lines.push('2. **Deploy this exact source tree with sales disabled** to the production Base44 app — RELEASE_CHECKLIST.md §1. If a project-local commit SHA is available above, the deploy must match it; exported archives without Git metadata are reported as unavailable rather than borrowing a parent workspace commit.');
lines.push('3. **Live Base44 Security scan** must report "Up to date — No issues found" after deploy — RELEASE_CHECKLIST.md §1.');
lines.push('4. **Stripe sandbox end-to-end after the rights gate is cleared**: $1 test purchase, $2.99 subscription, refresh persistence, double-click idempotency, Settings cancellation — RELEASE_CHECKLIST.md §5.');
lines.push('5. **PayPal sandbox end-to-end** (if PayPal is published after rights clearance): $2.99 subscription capture, plan validation, cancellation, and deletion — RELEASE_CHECKLIST.md §4.');
lines.push('6. **Two-account data isolation**: account A cannot read or alter Account B\'s results, journal, history, billing state, or AI sessions — RELEASE_CHECKLIST.md §5.');
lines.push('7. **Account deletion against a fresh account**: subscription cancels first, owned data removes, login stops working, repeat deletion is safe — RELEASE_CHECKLIST.md §5.');
lines.push('8. **Manual accessibility pass**: keyboard-only workflows, 320 px layout, 200 % zoom reflow, light/dark high-contrast, screen-reader focus-return — RELEASE_CHECKLIST.md §5.');
lines.push('9. **Google Play packaging** (Android): no APK, AAB, signing key, or Play Console verification exists in this repository, so no installed-build matrix can be run. WEB APPLICATION ONLY — NOT GOOGLE PLAY-READY. See GOOGLE_PLAY_RELEASE_CHECKLIST.md / GOOGLE_PLAY_READINESS_REPORT.md.');
lines.push('');

lines.push('## Build target');
lines.push('');
if (android.present.length === 0 && android.finds.length === 0) {
  lines.push('**WEB APPLICATION ONLY — NOT GOOGLE PLAY-READY.** This repository contains no Android project, no Capacitor configuration, no APK, no signed AAB, no signing key, and no Play Console verification. No APK, AAB, or signing result was fabricated or implied by this report. If Google Play publication is intended, generate a real signed AAB and complete GOOGLE_PLAY_RELEASE_CHECKLIST.md against that exact artefact.');
} else {
  lines.push('Android project markers detected (' + android.present.join(', ') + '); note that source review alone is NOT sufficient Play readiness — see GOOGLE_PLAY_RELEASE_CHECKLIST.md.');
}
lines.push('');

lines.push('## Environment preflight rules');
lines.push('');
lines.push('`scripts/release-preflight.mjs` agrees with the actual runtime requirements of the Stripe- and PayPal-backed payment flows:');
lines.push('');
lines.push('- Rejects `pansophy.com` / `www.pansophy.com` as a payment callback host in `VITE_PUBLIC_APP_URL`, `VITE_BASE44_APP_BASE_URL`, `PUBLIC_APP_URL`, and every entry of `APP_ORIGINS` while that domain serves the unrelated Wix site.');
lines.push('- Requires `VITE_BASE44_APP_ID`, HTTPS-only `VITE_BASE44_APP_BASE_URL`, HTTPS-only `VITE_PUBLIC_APP_URL`, HTTPS-only `PUBLIC_APP_URL`, and at least one HTTPS-only entry of `APP_ORIGINS`.');
lines.push('- Requires both `VITE_PUBLIC_APP_URL` and `PUBLIC_APP_URL` to be present in `APP_ORIGINS` so website-checkout handoffs and provider callbacks resolve to allowlisted app hosts.');
lines.push('- While sales are enabled, requires `STRIPE_ENV` to be exactly `test` or `live`, a `STRIPE_SECRET_KEY` whose prefix matches the declared mode (`sk_test_` for `test`, `sk_live_` for `live`), and a `whsec_`-prefixed `STRIPE_WEBHOOK_SECRET`.');
lines.push('- While sales are enabled and any PayPal client credential is set, requires `PAYPAL_CLIENT_ID` + `PAYPAL_CLIENT_SECRET` together, `PAYPAL_ENV=sandbox|live`, and an active `PAYPAL_ALL_ACCESS_PLAN_ID` so the $2.99/mo subscription fails closed rather than auto-provisioning a billing plan at runtime.');
lines.push('- While sales are enabled, rejects every paid product containing an assessment absent from the documentary-rights approval allowlist.');
lines.push('- Validates web/Play target consistency against `VITE_GOOGLE_PLAY_BUILD`.');
lines.push('- Reads secret settings only to validate presence and required prefixes; it never prints the raw values.');
lines.push('');

lines.push('## Truthfulness note');
lines.push('');
lines.push('A previous version of this report claimed "lint and typecheck passed, 69/69 tests passed" against an audited build that actually had one lint error, 36 type errors, and 97/102 tests passing. This regenerated report is produced only from the command output that the stages above actually emitted against the current working-tree commit — no count, date, or commit identifier is hand-edited. Pass/fail counts come from `node --test` TAP-style output (`# tests N`, `# pass N`, `# fail N`, `# skipped N`), ESLint JSON summary lines, TypeScript `error TSxxxx:` diagnostic counts, and `check:source` / preflight failure counts. The git commit SHA, branch, and upstream URL come from `git rev-parse` / `git config`. If any of those commands could not run, the corresponding field is marked `unavailable` rather than fabricated.');
lines.push('');
lines.push('---');
lines.push('Generated by `scripts/release-verify.mjs`.');

fs.writeFileSync(REPORT_PATH, lines.join('\n') + '\n');

// Console summary
console.log('\n=== release:verify summary ===');
for (const s of stageResults) {
  console.log('  ' + (s.raw.exit === 0 ? 'PASS' : 'FAIL') + '  ' + s.label);
}
console.log('  ' + (chain.exit === 0 ? 'PASS' : 'FAIL') + '  Complete chained command (release:chain)');
console.log('');
if (overallFailed) {
  console.log('Release verification FAILED — see ' + path.relative(root, REPORT_PATH));
} else {
  console.log((paidLaunchRightsBlocked
    ? 'Safe-deploy source verification PASSED; paid launch remains BLOCKED — see '
    : 'Release verification PASSED — see ') + path.relative(root, REPORT_PATH));
}

process.exit(overallFailed ? 1 : 0);
