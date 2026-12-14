export const TERMS_ACKNOWLEDGEMENT_KEY = 'personalitytest_consent_accepted';

export function hasTermsAcknowledgement(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(TERMS_ACKNOWLEDGEMENT_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveTermsAcknowledgement(storage = globalThis.localStorage) {
  try {
    storage?.setItem(TERMS_ACKNOWLEDGEMENT_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

export function clearTermsAcknowledgement(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(TERMS_ACKNOWLEDGEMENT_KEY);
  } catch (_error) {}
}

export function announceTermsAcknowledgementChanged(detail = {}) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pansophy-terms-acknowledgement-changed', { detail }));
  }
}
