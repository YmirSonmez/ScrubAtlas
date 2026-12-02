import type { APIRoute } from "astro";
import { base, catalog, href, labels } from "../lib/content";
export const GET: APIRoute = async ({ site }) => {
  const paths = [
    "",
    "akademi/",
    "ara/",
    "arastirma/",
    "kaynaklar/",
    "ogrenme/",
    "simulator/",
    "sinav/",
    "ongoru/",
    "eslestirme/",
    "anatomi-3b/",
  ].map((path) => base + "/" + path);
  const entries = await catalog();
  for (const kind of new Set(entries.map((e) => e.collection)))
    if (labels[kind]) paths.push(base + "/atlas/" + kind + "/");
  paths.push(...entries.map(href));
  const urls = site
    ? paths
        .map((path) => "<url><loc>" + new URL(path, site).href + "</loc></url>")
        .join("")
    : "";
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls +
      "</urlset>",
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
