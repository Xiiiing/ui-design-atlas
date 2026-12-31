// @ts-check
// Use readable public IDs for typical collections. The compact form carries
// four characters per item. Check uniqueness for the whole catalog on build.
/** @param {string} id */
export function shortKey(id) {
  let n = 5381;
  for (const c of id) n = (Math.imul(n, 33) ^ c.charCodeAt(0)) >>> 0;
  return (n % 36 ** 4).toString(36).padStart(4, "0");
}

/** @param {string} base @param {string[]} ids @param {string} locale */
export function selectionLink(base, ids, locale) {
  const link = new URL("./ai/collection.html", base);
  link.searchParams.set("lang", locale);
  const query = ids.join(",");
  return (
    link.href +
    (query.length <= 1750
      ? "&ids=" + query
      : "&keys=" + ids.map(shortKey).join(""))
  );
}

/** @template {{id:string}} T @param {URLSearchParams} params @param {T[]} rows */
export function resolveSelection(params, rows) {
  const keys = params.get("keys");
  const ids = params.get("ids");
  if (keys !== null && (!/^(?:[a-z0-9]{4})+$/.test(keys) || ids !== null))
    return [];
  const names = keys ? keys.match(/.{4}/g) || [] : (ids || "").split(",");
  const byKey = new Map(
    rows.map((row) => [keys ? shortKey(row.id) : row.id, row]),
  );
  return [...new Set(names)].flatMap((name) => byKey.get(name) || []);
}
