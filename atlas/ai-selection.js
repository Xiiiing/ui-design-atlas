// @ts-check
// Use readable public IDs for typical collections. The compact form carries
// four characters per item. Check uniqueness for the whole catalog on build.
/** @param {string} id */
export function shortKey(id) {
  let n = 5381;
  for (const c of id) n = (Math.imul(n, 33) ^ c.charCodeAt(0)) >>> 0;
  return (n % 36 ** 4).toString(36).padStart(4, "0");
}

// Two four-digit base-36 keys fit in seven URL-safe base-64 digits (42 bits,
// exact in a JS number). An unpaired final key stays in plain text.
const digits =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** @param {string} keys */
function packPairs(keys) {
  return (
    "~" +
    keys.replace(/.{8}/g, (pair) => {
      let value = parseInt(pair, 36);
      let encoded = "";
      for (let i = 0; i < 7; i++) {
        encoded = digits[value % 64] + encoded;
        value = Math.floor(value / 64);
      }
      return encoded;
    })
  );
}

/** @param {string} packed */
function unpackPairs(packed) {
  const tail = packed.length % 7;
  if (packed.length < 7 || (tail !== 0 && tail !== 4)) return "";
  let keys = "";
  for (let i = 0; i < packed.length - tail; i += 7) {
    let value = 0;
    for (const digit of packed.slice(i, i + 7)) {
      const n = digits.indexOf(digit);
      if (n < 0) return "";
      value = value * 64 + n;
    }
    if (value >= 36 ** 8) return "";
    keys += value.toString(36).padStart(8, "0");
  }
  return keys + packed.slice(packed.length - tail);
}

/** @param {string} base @param {string[]} ids @param {string} locale */
export function selectionLink(base, ids, locale) {
  const link = new URL("./ai/collection.html", base);
  link.searchParams.set("lang", locale);
  const query = ids.join(",");
  if (query.length <= 1750) return link.href + "&ids=" + query;
  const prefix = link.href + "&keys=";
  const keys = ids.map(shortKey).join("");
  return prefix + (prefix.length + keys.length < 2048 ? keys : packPairs(keys));
}

/** @template {{id:string}} T @param {URLSearchParams} params @param {T[]} rows */
export function resolveSelection(params, rows) {
  const raw = params.get("keys");
  const keys = raw?.startsWith("~") ? unpackPairs(raw.slice(1)) : raw;
  const ids = params.get("ids");
  if (keys !== null && (!/^(?:[a-z0-9]{4})+$/.test(keys) || ids !== null))
    return [];
  const names = keys ? keys.match(/.{4}/g) || [] : (ids || "").split(",");
  const byKey = new Map(
    rows.map((row) => [keys ? shortKey(row.id) : row.id, row]),
  );
  return [...new Set(names)].flatMap((name) => byKey.get(name) || []);
}
