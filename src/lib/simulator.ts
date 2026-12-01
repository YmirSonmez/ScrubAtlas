export const zones = [
  ["tray", "Karışık Set Selesi"],
  ["mayo", "Mayo Masası"],
  ["back", "Aksesuar Masası"],
  ["micro", "Mikrocerrahi Alanı"],
  ["supplies", "Özellikli Sarf Alanı"],
  ["suture", "Sütür Alanı"],
  ["sharp", "Kesici Delici Alet Alanı"],
] as const;
export type Zone = (typeof zones)[number][0];
export const levels = ["Başlangıç", "Orta", "İleri", "Uzman"] as const;
export const items = [
  {
    id: "mayo-scissors",
    name: "Mayo makası",
    allowed: ["mayo", "back"],
    tip: "Genel alet grubunu belirgin tutun.",
  },
  {
    id: "forceps",
    name: "Anatomik penset",
    allowed: ["mayo", "back"],
    tip: "Genel alet grubunda görünür bir yer ayırın.",
  },
  {
    id: "holder",
    name: "Portegü",
    allowed: ["mayo", "back"],
    tip: "Genel alet grubunda izlenebilir bir konum seçin.",
  },
  {
    id: "suture",
    name: "Sütür paketi",
    allowed: ["suture", "supplies"],
    tip: "Etiket görünürlüğünü koruyacak bir alan seçin.",
  },
  {
    id: "blade",
    name: "Bistüri ucu",
    allowed: ["sharp"],
    tip: "Simülasyonda kesici delici grubunu ayrı ve görünür tutun.",
  },
  {
    id: "micro-forceps",
    name: "Mikro penset",
    allowed: ["micro"],
    tip: "Hassas grubun ağır aletlerle temasını önleyin.",
  },
  {
    id: "drain",
    name: "Dren paketi",
    allowed: ["supplies", "back"],
    tip: "Özellikli sarf grubunda etiketi okunabilir tutun.",
  },
  {
    id: "specimen",
    name: "Numune etiketi",
    allowed: ["supplies"],
    tip: "Simülasyon etiketini hazırlık malzemeleriyle eşleştirin.",
  },
  {
    id: "bone",
    name: "Kemik ronjuru",
    allowed: ["back"],
    tip: "Ağır alet için destekli bir alan seçin.",
  },
  {
    id: "micro-holder",
    name: "Mikro portegü",
    allowed: ["micro"],
    tip: "Hassas aletler için ayrılan grubu kullanın.",
  },
  {
    id: "needle",
    name: "Boşta iğne maketi",
    allowed: ["sharp"],
    tip: "Simülasyonda kesici delici sayım görünürlüğünü koruyun.",
  },
  {
    id: "loop",
    name: "Vessel loop",
    allowed: ["supplies", "back"],
    tip: "Paketi görünür bir hazırlık alanında gruplandırın.",
  },
] as const;
export type Item = (typeof items)[number];
export const task = (level: number) =>
  items.slice(0, [5, 7, 9, 12][level] || 5);
export function evaluate(
  selection: readonly Item[],
  placement: Map<string, Zone>,
) {
  const rows = selection.map((item) => ({
    item,
    correct: (item.allowed as readonly Zone[]).includes(
      placement.get(item.id) || "tray",
    ),
  }));
  const heavy = placement.get("bone");
  const mixed =
    !!heavy &&
    heavy !== "tray" &&
    ["micro-forceps", "micro-holder"].some((id) => placement.get(id) === heavy);
  const score = Math.max(
    0,
    Math.round((rows.filter((row) => row.correct).length * 100) / rows.length) -
      (mixed ? 10 : 0),
  );
  return { score, rows, mixed };
}
