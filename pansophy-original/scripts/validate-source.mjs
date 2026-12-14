import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function walk(directory, predicate = () => true) {
  const results = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) results.push(...walk(absolute, predicate));
    else if (predicate(absolute)) results.push(absolute);
  }
  return results;
}

function relative(file) {
  return path.relative(root, file).replaceAll(path.sep, '/');
}

// Entities intentionally readable by anyone, including signed-out visitors.
// Each entry needs a justification; the validator keeps these public-read and
// enforces that create/update/delete stay restricted to admins.
const PUBLIC_READ_ENTITIES = new Set(['BlogArticle']);

// JSONC allows comments but JSON.parse silently keeps the last of duplicate
// object keys, which makes contradictory access-control rules ambiguous.
// This scans the raw JSONC text (comments stripped) and reports any duplicate
// key within an object scope, so a policy file can never carry two rules for
// the same operation.
function findDuplicateKeys(text) {
  const stripped = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n\r]*/g, '$1');
  const stack = [];
  let state = 'value';
  let line = 1;
  const duplicates = [];
  let i = 0;
  while (i < stripped.length) {
    const c = stripped[i];
    if (c === '\n') { line += 1; i += 1; continue; }
    if (c === '"') {
      let j = i + 1;
      let value = '';
      while (j < stripped.length) {
        const d = stripped[j];
        if (d === '\\') { value += stripped[j + 1] || ''; j += 2; continue; }
        if (d === '"') { j += 1; break; }
        if (d === '\n') line += 1;
        value += d; j += 1;
      }
      let k = j;
      while (k < stripped.length && /\s/.test(stripped[k])) k += 1;
      if (state === 'key' && stripped[k] === ':') {
        const scope = stack[stack.length - 1];
        if (scope && !scope.arr && scope.keys.has(value)) {
          duplicates.push(`"${value}" (near line ${line})`);
        } else if (scope && !scope.arr) {
          scope.keys.add(value);
        }
        state = 'colon';
      } else {
        state = 'value';
      }
      i = j; continue;
    }
    if (c === '{') { stack.push({ keys: new Set(), arr: false }); state = 'key'; i += 1; continue; }
    if (c === '[') { stack.push({ keys: new Set(), arr: true }); state = 'value'; i += 1; continue; }
    if (c === '}' || c === ']') { stack.pop(); state = 'value'; i += 1; continue; }
    if (c === ':') { state = 'value'; i += 1; continue; }
    if (c === ',') { const top = stack[stack.length - 1]; state = top && top.arr ? 'value' : 'key'; i += 1; continue; }
    if (/\s/.test(c)) { i += 1; continue; }
    state = 'value'; i += 1;
  }
  return duplicates;
}

const backendFiles = [
  ...walk(path.join(root, 'base44', 'functions'), (file) => file.endsWith('.ts')),
  ...walk(path.join(root, 'base44', 'shared'), (file) => file.endsWith('.ts')),
];

for (const file of backendFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  });
  for (const diagnostic of result.diagnostics || []) {
    if (diagnostic.category === ts.DiagnosticCategory.Error) {
      failures.push(`${relative(file)}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`);
    }
  }
}

const jsoncFiles = walk(path.join(root, 'base44'), (file) => file.endsWith('.jsonc'));
for (const file of jsoncFiles) {
  const parsed = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, 'utf8'));
  if (parsed.error) {
    failures.push(`${relative(file)}: invalid JSONC (${ts.flattenDiagnosticMessageText(parsed.error.messageText, ' ')})`);
  }
  const duplicates = findDuplicateKeys(fs.readFileSync(file, 'utf8'));
  if (duplicates.length) {
    failures.push(`${relative(file)}: duplicate JSONC key(s): ${duplicates.join('; ')}`);
  }
}

const entityFiles = walk(path.join(root, 'base44', 'entities'), (file) => file.endsWith('.jsonc'));
for (const file of entityFiles) {
  const parsed = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, 'utf8')).config;
  if (!parsed || parsed.name === 'User') continue;
  if (!parsed.rls) {
    failures.push(`${relative(file)}: missing entity RLS`);
    continue;
  }
  for (const operation of ['create', 'read', 'update', 'delete']) {
    if (!(operation in parsed.rls)) failures.push(`${relative(file)}: missing rls.${operation}`);
  }
  if (PUBLIC_READ_ENTITIES.has(parsed.name)) {
    if (parsed.rls.read !== true) {
      failures.push(`${relative(file)}: ${parsed.name} is declared public-read but rls.read is not \`true\``);
    }
    for (const op of ['create', 'update', 'delete']) {
      const rule = parsed.rls[op];
      const isOpen = rule === true || rule === null ||
        (rule && typeof rule === 'object' && !Array.isArray(rule) && Object.keys(rule).length === 0);
      if (isOpen) {
        failures.push(`${relative(file)}: public-read ${parsed.name} must keep ${op} restricted (admin-only), not open`);
      }
    }
  } else if (parsed.rls.read === true) {
    failures.push(`${relative(file)}: ${parsed.name} is not a declared public-read entity; rls.read must not be \`true\``);
  }
}

const methodProtectedFunctions = [
  'cancelMySubscription', 'capturePaypalOrder', 'capturePaypalSubscription',
  'createCheckoutSession', 'createPaypalOrder', 'createPaypalSubscription',
  'createSubscriptionCheckout', 'getMyAccess', 'getPaymentOptions',
  'reconcileUnlock', 'saveProfileTypes', 'stripeWebhook', 'verifyStripeSession',
  'verifyStripeSubscription', 'verifySubscription',
];
for (const functionName of methodProtectedFunctions) {
  const file = path.join(root, 'base44', 'functions', functionName, 'entry.ts');
  const source = fs.readFileSync(file, 'utf8');
  if (!/req\.method\s*!==\s*['"]POST['"]/.test(source)) {
    failures.push(`${relative(file)}: missing POST-only method guard`);
  }
}

const textFiles = [
  ...walk(path.join(root, 'src'), (file) => /\.(?:js|jsx|ts|tsx|css)$/.test(file)),
  ...backendFiles,
];
const secretPatterns = [
  /sk_(?:live|test)_[A-Za-z0-9]{12,}/,
  /whsec_[A-Za-z0-9]{12,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];
for (const file of textFiles) {
  const source = fs.readFileSync(file, 'utf8');
  if (secretPatterns.some((pattern) => pattern.test(source))) {
    failures.push(`${relative(file)}: possible committed secret`);
  }
}

if (failures.length) {
  console.error(`Source validation failed (${failures.length} issue${failures.length === 1 ? '' : 's'}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Source validation passed: ${backendFiles.length} backend TypeScript files, ${jsoncFiles.length} JSONC files, ${entityFiles.length - 1} custom entity RLS definitions, and ${methodProtectedFunctions.length} POST-only functions.`);