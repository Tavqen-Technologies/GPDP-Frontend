/**
 * Formats resolved Next.js App Router `searchParams` into a serialized query suffix (`?a=1` or `""`).
 */
export function serializeSearchParams(
  searchParams: Record<string, string | string[] | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        query.append(key, item);
      });
    } else if (typeof value === 'string') {
      query.append(key, value);
    }
  }
  const serialized = query.toString();
  return serialized ? `?${serialized}` : '';
}
