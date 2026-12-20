// Sites for which only the country is kept: region and city are dropped at collection.
// genevievebergeron.ca (decision of 2026-12-20, privacy policy). Régitex keeps full precision.
export const COUNTRY_ONLY_WEBSITES = new Set(['115d7df9-da81-4dda-ab6f-aefd3104030c']);

export function applyGeoPrecision<T extends { region?: string; city?: string }>(
  websiteId: string | undefined,
  info: T,
): T {
  if (websiteId && COUNTRY_ONLY_WEBSITES.has(websiteId)) {
    return { ...info, region: undefined, city: undefined };
  }

  return info;
}
