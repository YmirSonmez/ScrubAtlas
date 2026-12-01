# Katkı

1. Yerel dal açın ve `npm ci` çalıştırın.
2. Değişiklikleri küçük PR'lara bölün. Kaynak, lisans ve eğitim etkisini PR'da belgeleyin.
3. `npm run check`, `npm test`, `npm run build` ve uygun tarayıcı testlerini çalıştırın.
4. Yayın veya klinik bilgi değişiyorsa klinik inceleme yönergesini izleyin.

Yeni adaptörde `scripts/discover.py` içindeki `Adapter` sınıfını genişletin. Resmi API'den Work kayıtları döndürün. `ADAPTERS` kaydını ve `data/sources.json` politikasını birlikte ekleyin. Kimlik, yayın türü, açık erişim, lisans ve geri çekilme sinyallerini ayrı eşleyin. Kısmi erişim, boş sonuç ve API hatalarını test edin. Önce `--topics 1 --limit 2 --output /tmp/scrubatlas-probe.json` ile kontrol edin.

Tüm yerel işlemler için [README](README.md), içerik ve görsel için [İçerik yönergesi](CONTENT_GUIDELINES.md).
