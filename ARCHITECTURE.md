# Mimari

Astro 7.4.14, MDX 8.1.6, TypeScript 6.0.3, Tailwind 4.3.5 ve Pagefind 1.6.0 sürümleri lock dosyasında sabitlenir. TypeScript 6, Astro kontrol aracının desteklediği güncel ana sürümdür. Zod şeması Astro içerik koleksiyonlarını derleme sırasında doğrular. Astro statik rotaları, küçük sayfa betikleri ve yerel durumla dağıtır. Sayfa iskeleti, gezinme, içerik modeli ve öğrenme mantığı ayrı modüllerdedir.

`src/content.config.ts` Markdown ve MDX koleksiyonlarını tanımlar. `src/lib/content.ts` genel erişime yalnızca Published durumunu taşır. Karşılaştırma alanları yapılandırılmış metadata kullanır. Araştırma dizini, eğitim içeriklerinden bağımsız JSON kayıtlarıyla derlenir. Arama normalize edilmiş terimler, branş, seviye, tür ve kategori kullanır. Derlemede oluşan Pagefind indeksi tam metin eşleşmelerini ekler.

`scripts/discover.py` kaynakları Python standart kütüphanesiyle sorgular. Her adaptör ortak `find(topic, limit, doi)` sözleşmesini kullanır. Sonuçlar 6 saatlik yerel önbellekten, yeniden denemelerden ve kaynak bazlı istek aralığından geçer. DOI, PMID, PMCID ve URL eşleşmeleri birleştirilir. Ürün araştırma türünü ve kaynak güvenilirliğini birbirine karıştırmaz. Başlık ve metadata, tam metin incelemesinin yerini tutmaz.

Tarayıcı durumu sürümlü LocalStorage anahtarında tutulur. Tekrar aralıkları 1, 2, 4, 8 ve 16 gündür. Simülasyon birden fazla kabul edilen alanı ve hassas/ağır alet çakışmasını değerlendirir. Servis çalışanı derleme varlıklarını içerik hash'i ile sürümler. Büyük koleksiyonlarda sonraki adım, çevrimdışı önbellek seçimlerini kullanıcıya açmaktır.

- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Pagefind](https://pagefind.app/docs/)
- [Astro GitHub Pages dağıtımı](https://docs.astro.build/en/guides/deploy/github/)
