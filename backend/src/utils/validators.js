/**
 * Escapes special RegExp characters to prevent ReDoS on user search queries.
 */
export function escapeRegex(input = '') {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates that an image URL is a safe http(s) URL or an inline image Data URI.
 */
export function isValidImageSource(value = '') {
  return /^https?:\/\/.+|^data:image\/(jpeg|jpg|png|webp|gif);base64,/.test(value);
}

/**
 * Clamps pagination values to safe, predictable bounds.
 */
export function parsePagination(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(25, Math.max(1, parseInt(query.limit, 10) || 8));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
