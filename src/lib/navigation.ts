const paths = {
  heart:
    '<path d="M20.8 8.6c0 4.4-8.8 9.4-8.8 9.4S3.2 13 3.2 8.6A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8.8 1.6Z"/><path d="M3 12h5l2-4 2 7 2-3h7"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
  scissors:
    '<circle cx="6" cy="6" r="3"/><path d="M8 8l12 12M8 16 20 4"/><circle cx="6" cy="18" r="3"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
  thread:
    '<path d="M16 3a5 5 0 0 1 5 5c0 4-6 10-11 11L3 21l2-7C6 9 12 3 16 3Z"/><path d="m14 10 3-3M3 21l6-6"/>',
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4Zm0 0 9 4 9-4M12 11v10m-5-16 10 4"/>',
  book: '<path d="M12 7a7 7 0 0 0-5-2H3v14h4a7 7 0 0 1 5 2 7 7 0 0 1 5-2h4V5h-4a7 7 0 0 0-5 2Zm0 0v14"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6Z"/>',
  shield:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4Z"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M19 5l-1 1M6 18l-1 1"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  shuffle:
    '<path d="M3 6h3l12 12h3m-4-4 4 4-4 4m-4-12 5-4h3m-4-4 4 4-4 4M3 18h3l3-3"/>',
  chart: '<path d="M4 19h16M7 15v-4m5 4V7m5 8V4"/>',
} as const;
type Icon = keyof typeof paths;
export const icons = Object.fromEntries(
  Object.entries(paths).map(([id, path]) => [
    id,
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
      path +
      "</svg>",
  ]),
) as Record<Icon, string>;
type Item = [string, string, Icon, string];
export const groups: { title: string; items: Item[] }[] = [
  { title: "GENEL", items: [["home", "Öğrenme Paneli", "home", "/"]] },
  {
    title: "ATLASLAR",
    items: [
      ["instruments", "Cerrahi Alet Atlası", "scissors", "/atlas/instruments/"],
      ["procedures", "Ameliyat Atlası", "layers", "/atlas/procedures/"],
      ["sutures", "Sütür ve İğne Atlası", "thread", "/atlas/sutures/"],
      ["consumables", "Özellikli Sarf Atlası", "box", "/atlas/consumables/"],
    ],
  },
  {
    title: "EĞİTİM VE UYGULAMA",
    items: [
      ["academy", "Eğitim Akademisi", "book", "/akademi/"],
      ["table-management", "Masa Yönetimi", "grid", "/atlas/table-management/"],
      ["simulator", "Masa Simülatörü", "grid", "/simulator/"],
      ["anatomy", "3B Anatomi Simülasyonu", "layers", "/anatomi-3b/"],
      ["scenarios", "Klinik Senaryolar", "shield", "/atlas/scenarios/"],
      ["quiz", "Mini Sınavlar", "bolt", "/sinav/"],
    ],
  },
  {
    title: "KÜTÜPHANE",
    items: [
      ["research", "Bilimsel Araştırmalar", "search", "/arastirma/"],
      ["progress", "Öğrenme ve Favoriler", "bookmark", "/ogrenme/"],
      ["sources", "Kaynak Dizini", "shield", "/kaynaklar/"],
    ],
  },
];
