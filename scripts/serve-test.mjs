import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
const base = (process.env.SITE_BASE || "").replace(/\/$/, "");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};
createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
    if (
      !path.startsWith(base + "/") ||
      path.split("/").includes("..") ||
      path.includes("\\")
    )
      throw Error("Path");
    const file = join(
      "dist",
      path.slice(base.length),
      path.endsWith("/") ? "index.html" : "",
    );
    const body = await readFile(file);
    response
      .writeHead(200, {
        "Content-Type": types[extname(file)] || "application/octet-stream",
      })
      .end(body);
  } catch {
    response
      .writeHead(404, { "Content-Type": types[".html"] })
      .end(await readFile("dist/404.html").catch(() => Buffer.from("404")));
  }
}).listen(Number(process.env.TEST_PORT || 4322), "0.0.0.0");
