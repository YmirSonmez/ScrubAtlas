# Kaynak politikası

`data/sources.json` merkezi kayıt defteridir. Alanlar kaynak kimliği, URL, tür, güvenilirlik açıklaması, API ve RSS durumu, erişim, lisans ve yeniden kullanım koşulları, son başarılı tarama, sıklık, hız ve etkinliktir. Pasif kayıtların belge düzeyinde erişim ve lisans değerlendirmesi sürer.

| Kaynak | Erişim | Yayın politikası |
| --- | --- | --- |
| PubMed | E-utilities ESearch ve ESummary | Bibliyografik metadata. NCBI kimliği ve kayıt türü korunur. |
| Europe PMC | REST Search | Bibliyografi, açık erişim sinyali ve bildirilen lisans. Tam metin aktarımı ayrı izne tabi. |
| Crossref | Works REST | DOI, yayın ilişkileri ve yayıncı tarafından kaydedilen lisans. |
| OpenAlex | Works API ve anahtar | CC0 dizin metadata. Makalenin kendi lisansı ayrı. |
| Unpaywall | V2 DOI ve iletişim e-postası | Açık erişim ve yayıncı konumu sinyali. |
| NICE, WHO, AAOS | Belge bağlantısı | Kaynağa atıfla özgün eğitim alıştırmaları. |
| Sağlık Bakanlığı ve Türkiye dizinleri | Resmi belge bağlantısı ve editoryal inceleme | Güncellik, kurum ve belge kapsamı doğrulanır. |
| Üreticiler | Resmi ürün kataloğu veya IFU | Ürün kodu ve bölge doğrulanır. Ürün fotoğrafı ve IFU çoğaltımı izne tabi. |

Açık erişim, lisansın serbest yeniden kullanıma izin verdiğini göstermez. Kaynak denetimi HTTP bölümünü, lisans kontrolü telif koşulunu, klinik inceleme içeriğin doğruluğunu değerlendirir. Yokluğu, geri çekme sinyalinin bulunmadığı anlamına gelir ve makaleyi klinik olarak doğrulamaz. Araştırma iş akışları tam metin kopyalamaz.

- [NCBI E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/)
- [Europe PMC](https://europepmc.org/RestfulWebService)
- [Crossref REST](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)
- [OpenAlex](https://docs.openalex.org/)
- [Unpaywall](https://unpaywall.org/products/api)
