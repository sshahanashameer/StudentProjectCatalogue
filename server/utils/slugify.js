/**
 * Converts a title into a URL-safe slug and ensures uniqueness via a check callback.
 */
export function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";
}

export async function generateUniqueSlug(title, existsFn) {
  const base = toSlug(title);
  let candidate = base;
  let suffix = 2;

  while (await existsFn(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}
