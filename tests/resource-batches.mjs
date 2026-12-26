// Keep each browser trace and test timeout bounded as the library grows.
// Ranges in the report are one-based, inclusive and keep the catalog order.
export function* batches(items, size) {
  for (let start = 0; start < items.length; start += size) {
    const batch = items.slice(start, start + size);
    yield { batch, range: `${start + 1}–${start + batch.length}` };
  }
}
