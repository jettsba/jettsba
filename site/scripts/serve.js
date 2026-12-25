import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { extname } from "node:path";
import { LANGUAGES, pages, pathOf, renderPage, SRC } from "./pages.js";

// A server for development: files go straight from src, pages are put together on every request.
// Run with --host to open the site from a phone in the same network
const PORT = process.env.PORT ?? 5190;
const isPublic = process.argv.includes("--host");

const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const addresses = new Map(
  pages.flatMap((page) =>
    LANGUAGES.map((language) => [pathOf(page, language), { page, language }]),
  ),
);

async function readPath(path) {
  const address = addresses.get(path);
  if (address) return { type: ".html", body: await renderPage(address.page, address.language) };
  const file = new URL(`.${path}`, SRC);
  if (!file.href.startsWith(SRC.href)) throw new Error("outside of src");
  return { type: extname(path), body: await readFile(file) };
}

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  try {
    const { type, body } = await readPath(pathname);
    const contentType = TYPES[type] ?? "application/octet-stream";
    response.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-cache" });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

server.listen(PORT, isPublic ? "0.0.0.0" : "localhost", () => {
  console.log(`http://localhost:${PORT}`);
  if (!isPublic) return;
  Object.values(networkInterfaces())
    .flat()
    .filter(({ family, internal }) => family === "IPv4" && !internal)
    .forEach(({ address }) => console.log(`http://${address}:${PORT}`));
});
