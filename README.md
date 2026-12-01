# ScrubAtlas

ScrubAtlas, ameliyathane hemşireliği için Türkçe kaynak okumaları, atlaslar, eğitim simülasyonları ve bibliyografik keşif sunar. İlerleme ve favoriler tarayıcıda saklanır.

## Yerel geliştirme

Node.js 24, npm ve Python 3.12 veya üzeri gerekir.

```bash
npm ci
npm run dev
npm run check
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

Statik dağıtım çıktısı `dist/` dizinindedir. Üretim derlemesi ve HTTPS, çevrimdışı önbelleği etkinleştirir. GitHub Pages alt yolu için `SITE_BASE=/ScrubAtlas` kullanılır.

```bash
python scripts/discover.py --source pubmed europe-pmc --topics 4 --limit 6
python scripts/audit.py links
```

Yayınlanmış eğitim materyali kaynak okuması ve simülasyon kapsamındadır. Klinik taslaklar GitHub inceleme sürecinde tutulur. Bilimsel araştırma kayıtları, klinik öneri üretmeyen bir bibliyografik dizindir. Bu platform eğitim amaçlıdır. Uygulamada kurum prosedürü, hekim istemi ve güncel üretici talimatları önceliklidir.

- [Mimari](ARCHITECTURE.md)
- [İçerik yönergesi](CONTENT_GUIDELINES.md)
- [Kaynak politikası](SOURCE_POLICY.md)
- [Klinik inceleme](CLINICAL_REVIEW.md)
- [Dağıtım](DEPLOYMENT.md)
- [Katkı](CONTRIBUTING.md)
- [Yol haritası](ROADMAP.md)
- [Güvenlik](SECURITY.md)
