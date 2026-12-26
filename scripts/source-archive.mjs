import archiver from "archiver";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { buffer } from "node:stream/consumers";

// Use the same bytes and relative paths for prebuilt downloads and dev requests.
export async function sourceArchive(slug, manifest, notice) {
  const zip = archiver("zip", { zlib: { level: 6 } });
  for (const [name, content] of Object.entries(manifest.files))
    zip.append(content, { name: `${slug}/${name}` });
  for (const [name, content] of Object.entries(manifest.binaryFiles || {}))
    zip.append(Buffer.from(content, "base64"), { name: `${slug}/${name}` });
  if (manifest.project !== "static")
    zip.append(notice, { name: `${slug}/THIRD_PARTY_NOTICES.md` });
  const [bytes] = await Promise.all([buffer(zip), zip.finalize()]);
  return bytes;
}

// Both inputs belong to the same immutable development generation. Changes
// during a download cannot mix a previous source file with a later notice.
export async function readDeliveryFile(directory, relative) {
  const match = /^downloads\/resources\/([a-z0-9-]+)\.zip$/.exec(relative);
  if (!match) return readFile(path.join(directory, relative));
  const slug = match[1];
  const [source, notices] = await Promise.all([
    readFile(path.join(directory, "code/resources", slug + ".json"), "utf8"),
    readFile(path.join(directory, ".resource-notices.json"), "utf8"),
  ]);
  const group = JSON.parse(notices).find(([, ids]) => ids.includes(slug));
  if (!group) throw Error("Missing notices for " + slug);
  return sourceArchive(slug, JSON.parse(source), group[0]);
}
