import { createServer } from "node:http";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";

const directory = path.resolve(import.meta.dirname, "../dist");
const port = Number(process.env.PORT || 4180);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
};
export async function serveAsset(route, response) {
  try {
    const file = await realpath(
      path.join(directory, !route || route === "/" ? "index.html" : route),
    );
    if (!file.startsWith(directory + path.sep))
      return response.writeHead(403).end();
    const data = await readFile(file);
    response.writeHead(200, {
      "Content-Type": mime[path.extname(file)] || "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    });
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
}
if (import.meta.main)
  createServer(async (request, response) => {
    try {
      const route = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      await serveAsset(route, response);
    } catch {
      response.writeHead(400).end();
    }
  }).listen(port, "127.0.0.1", () =>
    console.log(`UI Moments · http://127.0.0.1:${port}/`),
  );
