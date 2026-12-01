# Klinik inceleme

İçerik yaşam döngüsü Discovered → Imported → Draft → Source Verified → Clinical Review Required → Approved → Published biçimindedir. Güncelleme gerektiğinde Needs Update, reddedildiğinde Rejected, kullanım dışına alındığında Archived durumuna geçin. Durum değişikliklerini PR açıklamasında sürüm, gerekçe ve tarih ile kaydedin.

1. Editör, erişilen belge ve bölümünü, lisansı, kaynak sürümünü ve her iddianın kaynağını kontrol eder.
2. Yetkili klinisyen kaynakları, Türkiye'deki uygulama bağlamını ve metnin klinik sınırlarını inceler. İnceleme kaydı ilgili PR ile ilişkilendirilir.
3. Depo yöneticisi uzmanlığı doğrulanmış GitHub hesabını `data/clinical-reviewers.json` ve klinik içerik CODEOWNERS kuralına ekler. Başlangıçta liste boştur ve derleme klinik Approved/Published kayıtlarını reddeder.
4. GitHub main korumasında PR, kod sahibi incelemesi, önceki onayların yeni committe kaldırılması, son gönderi için ayrı onay, zorunlu testler ve doğrudan push kısıtlaması etkinleştirilir.
5. İnsan onayı ve güncel kaynak doğrulama tarihi kayıt altına alınınca çalışan PR, yayın durumunu günceller. Astro Published durumunu dışa aktarır ve doğrulama başarısızsa üretim derlemesi durur.

Bilimsel makale bibliyografisi bu klinik yayın sürecinden bağımsız görünür. AI taslağı, incelenmiş kanıt dosyalarından hazırlanır ve editorial/drafts altında GitHub taslak PR olarak kalır. Alıntı eşleştirmesi klinik anlam doğrulamasının yerini tutmaz.
