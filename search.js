// @ts-check
// Build once from bilingual catalog fields; queries never stringify resources.
/** @param {unknown} value */
export const normalize = (value) =>
  String(value).normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");
/** @param {unknown} value @returns {string[]} */
const strings = (value) =>
  value == null
    ? []
    : typeof value === "object"
      ? Object.values(value).flatMap(strings)
      : [normalize(value)];

/** @template T @param {T[]} items @param {(item:T)=>{names:unknown;aliases?:unknown;description?:unknown;context?:unknown;labels?:unknown}} fields */
export function createSearchIndex(items, fields) {
  return new Map(
    items.map((item) => {
      const { names, aliases, description, context, labels } = fields(item);
      const groups = [names, aliases, description, context, labels].map(
        strings,
      );
      return [item, { groups, text: groups.flat().join(" ") }];
    }),
  );
}

// English whole tokens outrank prefixes and partial matches. For CJK,
// a contiguous match already has the highest strength.
/** @param {string} word @param {string[]} values */
function strength(word, values) {
  let best = 0;
  for (const value of values) {
    if (!value.includes(word)) continue;
    if (!/^[a-z0-9-]+$/.test(word)) return 3;
    const tokens = value.split(/[^a-z0-9-]+/);
    if (tokens.includes(word)) return 3;
    if (best < 2) best = tokens.some((token) => token.startsWith(word)) ? 2 : 1;
  }
  return best;
}

/** @template T @param {T[]} items @param {string} query @param {Pick<Map<T,{groups:string[][];text:string}>, "get">} index @returns {T[]} */
export function rankSearch(items, query, index) {
  const phrase = normalize(query || "");
  if (!phrase) return [...items];
  const words = phrase.split(" ");
  return items
    .map((item, order) => {
      const entry = index.get(item);
      if (!entry) return null;
      const { groups, text } = entry;
      if (!words.every((word) => text.includes(word))) return null;
      const [names, aliases, descriptions, , labels] = groups;
      /** @param {string[]} values */
      const contains = (values) =>
        values.some((value) => value.includes(phrase));
      let quality = 3;
      let descriptionMatch = true;
      let wordScore = 0;
      for (const word of words) {
        const name = strength(word, names);
        const alias = strength(word, aliases);
        const description = strength(word, descriptions);
        quality = Math.min(quality, Math.max(name, alias));
        descriptionMatch &&= description === 3;
        wordScore += name * 4 + alias * 3 + description * 2;
      }
      const tier = names.includes(phrase)
        ? 9
        : quality === 3
          ? 8
          : labels.includes(phrase)
            ? 7.5
            : descriptionMatch
              ? 7
              : quality === 2
                ? 6
                : contains(names)
                  ? 4
                  : contains(aliases)
                    ? 3
                    : contains(descriptions)
                      ? 2
                      : 1;
      return { item, tier, wordScore, order };
    })
    .filter((entry) => entry !== null)
    .sort(
      (a, b) =>
        b.tier - a.tier || b.wordScore - a.wordScore || a.order - b.order,
    )
    .map(({ item }) => item);
}
