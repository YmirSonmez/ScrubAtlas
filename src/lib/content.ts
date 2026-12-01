import { getCollection, type CollectionEntry } from "astro:content";
import { kinds } from "./schema";
export const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export type Entry = CollectionEntry<(typeof kinds)[number]>;
export const labels: Record<(typeof kinds)[number], string> = {
  instruments: "Cerrahi Alet Atlası",
  procedures: "Ameliyat Atlası",
  sutures: "Sütür ve İğne Atlası",
  consumables: "Özellikli Sarf Atlası",
  devices: "Cihazlar",
  theory: "Teorik Eğitim",
  "practical-tips": "Pratik Bilgiler",
  positioning: "Pozisyonlar",
  draping: "Cerrahi Örtüm",
  "table-management": "Masa Yönetimi",
  research: "Araştırma",
  scenarios: "Klinik Senaryolar",
  quizzes: "Mini Sınavlar",
  flashcards: "Tekrar Kartları",
  glossary: "Terim Sözlüğü",
  sources: "Kaynaklar",
};
export function href(entry: Entry) {
  return base + "/atlas/" + entry.id + "/";
}
export const catalog = async () =>
  (await Promise.all(kinds.map((kind) => getCollection(kind))))
    .flat()
    .filter((entry) => entry.data.status === "Published")
    .sort(
      (a, b) =>
        b.data.updated.localeCompare(a.data.updated) ||
        a.data.title.localeCompare(b.data.title, "tr"),
    );
