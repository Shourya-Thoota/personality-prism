import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveReturnTo } from '../src/lib/authReturnTo.js';

const ORIGIN = 'https://app.personalityprism.example';

test('same-origin internal paths pass through verbatim', () => {
  assert.equal(resolveReturnTo('?returnTo=/MyTypes', ORIGIN), '/MyTypes');
  assert.equal(resolveReturnTo('?returnTo=/Profile/insights?expand=1', ORIGIN), '/Profile/insights?expand=1');
  assert.equal(resolveReturnTo('?returnTo=/AICoach', ORIGIN), '/AICoach');
});

test('no returnTo falls back to home rather than exposing the absence', () => {
  assert.equal(resolveReturnTo('', ORIGIN), '/');
  assert.equal(resolveReturnTo('?other=value', ORIGIN), '/');
});

test('cross-origin redirect URLs are rejected', () => {
  assert.equal(resolveReturnTo('?returnTo=https://evil.example/path', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=//evil.example/path', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=/\\evil.example', ORIGIN), '/');
  // Protocol-relative forms that resolve same-origin but normalize to //evil
  // when assigned to location.href must also be blocked.
  assert.equal(resolveReturnTo('?returnTo=/.//evil.example', ORIGIN), '/');
});

test('app-bootstrap params that could hijack the freshly issued session are stripped', () => {
  // app_id / app_base_url / functions_version / access_token / from_url are
  // persisted by app-params.js before the SDK initializes — never trust them
  // from a caller-controlled returnTo.
  assert.equal(resolveReturnTo('?returnTo=/Dashboard?app_id=attacker', ORIGIN), '/Dashboard');
  assert.equal(
    resolveReturnTo('?returnTo=/Dashboard?app_base_url=https%3A%2F%2Fevil.example', ORIGIN),
    '/Dashboard',
  );
  assert.equal(
    resolveReturnTo(
      '?returnTo=https%3A%2F%2Fapp.personalityprism.example%2FProfile%3Faccess_token%3Dleak',
      ORIGIN,
    ),
    '/Profile',
  );
});

test('innocuous query params are preserved but escape attempts are not', () => {
  assert.equal(resolveReturnTo('?returnTo=/Journal%3Ftag%3Dfocus', ORIGIN), '/Journal?tag=focus');
  assert.equal(resolveReturnTo('?returnTo=https%3A%2F%2Fevil.example', ORIGIN), '/');
});

test('javascript:, data:, and other non-http(s) schemes are rejected as open-redirect attempts', () => {
  assert.equal(resolveReturnTo('?returnTo=javascript:alert(document.cookie)', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=data:text/html,base64', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=mailto:support@example.com', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=tel:1234', ORIGIN), '/');
});