export function maskMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 4) {
    return '****';
  }

  const lastFour = digits.slice(-4);
  const maskLength = Math.max(digits.length - 4, 6);
  return `${'*'.repeat(maskLength)}${lastFour}`;
}
