export function isValidRoomCode(code) {
  return /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(String(code).toUpperCase().trim());
}

export function evaluatePasswordStrength(password) {
  const value = String(password || '');
  const checks = {
    minLength: value.length >= 8,
    uppercase: /[A-Z]/.test(value),
    lowercase: /[a-z]/.test(value),
    number: /[0-9]/.test(value),
    special: /[^A-Za-z0-9]/.test(value),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const level = score <= 2 ? 'weak' : score <= 4 ? 'medium' : 'strong';
  const percent = (score / 5) * 100;

  return {
    checks,
    score,
    level,
    percent,
    isStrong: score === 5,
  };
}
