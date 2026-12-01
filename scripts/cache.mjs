import { readdir, writeFile, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile() && f.name !== "sw.js" && !f.name.endsWith(".map"))
  .map((f) => f.parentPath.replace(/^dist\/?/, "") + "/" + f.name)
  .map((f) => f.replace(/^\//, ""))
  .sort();
const hash = createHash("sha256");
for (const file of files) hash.update(await readFile("dist/" + file));
await writeFile(
  "dist/sw.js",
  `
const cacheName = "scrubatlas-${hash.digest("hex").slice(0, 12)}";
const files = ${JSON.stringify(files.map((f) => f.replace(/index\.html$/, "") || "./"))};
self.addEventListener("install", event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("scrubatlas-")&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET"||!event.request.url.startsWith(self.registration.scope)||event.request.url.endsWith("/sw.js"))return;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(event.request,{ignoreSearch:event.request.mode==="navigate"})) || fetch(event.request)));
});
`,
);
