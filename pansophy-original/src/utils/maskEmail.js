/**
 * Masks an email address for display.
 * "vibhav@gmail.com" -> "vib****@gma***.com"
 */
export function maskEmail(email) {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!domain) return email;

  const localMasked = local.slice(0, 3) + '****';
  const dotIdx = domain.lastIndexOf('.');
  const tld = dotIdx > -1 ? domain.slice(dotIdx) : '';
  const domainBase = dotIdx > -1 ? domain.slice(0, dotIdx) : domain;
  const domainMasked = domainBase.slice(0, 3) + '***' + tld;

  return `${localMasked}@${domainMasked}`;
}
