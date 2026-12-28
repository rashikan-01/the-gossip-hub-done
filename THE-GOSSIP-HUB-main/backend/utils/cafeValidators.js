const MAX_URL_LENGTH = 2048;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_HANDLE_RE = /^@[A-Za-z0-9._]{1,30}$/;

function isValidHttpsUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidEmail(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 254 && EMAIL_RE.test(trimmed);
}

function isValidInstagramHandle(value) {
  if (typeof value !== "string") return false;
  return INSTAGRAM_HANDLE_RE.test(value.trim());
}

module.exports = {
  MAX_URL_LENGTH,
  isValidHttpsUrl,
  isValidEmail,
  isValidInstagramHandle,
};
