// Matching a search against the groups, shared by the homepage search and the /groups directory.
// It runs in the browser, so it works without a search service.

export interface SearchableGroup {
  slug: string;
  /** Province code, for postal code searches */
  province: string;
  /** The group's own names, e.g. its city, name and station code. Searching one opens the group. */
  names: string[];
  /** Where the group is, e.g. its province, province code and region */
  places: string[];
}

/** Case- and accent-insensitive, so "montreal" finds Montréal */
export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

// A postal code's first letter gives its province; X is shared by the Northwest Territories and Nunavut
const postalProvinces: Record<string, string[]> = {
  a: ["nl"],
  b: ["ns"],
  c: ["pe"],
  e: ["nb"],
  g: ["qc"],
  h: ["qc"],
  j: ["qc"],
  k: ["on"],
  l: ["on"],
  m: ["on"],
  n: ["on"],
  p: ["on"],
  r: ["mb"],
  s: ["sk"],
  t: ["ab"],
  v: ["bc"],
  x: ["nt", "nu"],
  y: ["yt"],
};

// The first three characters are enough: "K1A", "K1A 0B1" or "k1a0b1"
const postalCode = /^([a-z])\d[a-z](\s?\d[a-z]\d)?$/;

/** The group a search names outright, to go straight to its page */
export function exactGroup(query: string, groups: SearchableGroup[]) {
  const wanted = normalize(query);
  if (!wanted) return undefined;
  return groups.find((group) => group.names.some((name) => normalize(name) === wanted));
}

// Whole, or from the start of any word: "tor" finds Toronto, "brunswick" New Brunswick
const startsWith = (term: string, wanted: string) => {
  const words = normalize(term);
  return words.startsWith(wanted) || words.split(/[^a-z0-9]+/).some((word) => word.startsWith(wanted));
};

/** Whether a group matches a search. An empty search matches every group. */
export function matchesSearch(group: SearchableGroup, query: string) {
  const wanted = normalize(query);
  if (!wanted) return true;

  const postal = wanted.match(postalCode);
  if (postal) return postalProvinces[postal[1]]?.includes(group.province) ?? false;

  return [...group.names, ...group.places].some((term) => startsWith(term, wanted));
}
