/**
 * Copy text in modern browsers and older embedded web views. The fallback is
 * especially useful for Android wrappers where navigator.clipboard may be
 * unavailable even though ordinary selection and copy still work.
 */
export async function copyText(text) {
  const value = String(text ?? '');
  if (!value) throw new Error('Nothing to copy');

  if (globalThis.navigator?.clipboard?.writeText) {
    try {
      await globalThis.navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Continue to the selection-based fallback.
    }
  }

  const documentRef = globalThis.document;
  if (!documentRef?.body || typeof documentRef.execCommand !== 'function') {
    throw new Error('Copy is not supported in this browser');
  }

  const input = documentRef.createElement('textarea');
  input.value = value;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  input.style.pointerEvents = 'none';
  documentRef.body.appendChild(input);
  input.focus();
  input.select();

  try {
    if (!documentRef.execCommand('copy')) throw new Error('Copy command failed');
    return true;
  } finally {
    input.remove();
  }
}
