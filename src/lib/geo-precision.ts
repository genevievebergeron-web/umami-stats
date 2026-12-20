import { COUNTRY_ONLY_WEBSITES } from './retention';

// Region and city are dropped at collection for country-only sites:
// genevievebergeron.ca (decision of 2026-12-20, privacy policy). Régitex keeps full precision.
export { COUNTRY_ONLY_WEBSITES };

export function applyGeoPrecision<T extends { region?: string; city?: string }>(
  websiteId: string | undefined,
  info: T,
): T {
  if (websiteId && COUNTRY_ONLY_WEBSITES.has(websiteId)) {
    return { ...info, region: undefined, city: undefined };
  }

  return info;
}
