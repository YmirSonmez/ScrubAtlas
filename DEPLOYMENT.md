# Dağıtım

GitHub deposunda Settings → Pages bölümünde kaynak olarak GitHub Actions seçilir. Dağıtım iş akışı varsayılan olarak main dalında ve elle çalışır. `configure-pages` temel yolu ve origin değerini sağlar. Actions ortamı `github-pages` ve OIDC izinleri ile statik çıktıyı yayınlar.

```bash
SITE_URL=https://ymirsonmez.github.io SITE_BASE=/ScrubAtlas npm run build
SITE_BASE=/ScrubAtlas npm run preview
SITE_BASE=/ScrubAtlas npm run test:e2e
```

GitHub Actions altında on iş akışı vardır. Build and Test Node/Python ve Chromium testleri çalıştırır. Validate Content kaynak ve içerik şemasını denetler. Deploy GitHub Pages main çıktısını üretir. Discover Scientific Sources günlük, sınırlı tarama sonuçlarını artefakt yapar. Update Research Library haftalık bibliyografi PR'ı açabilir. Check Broken Links, Check Source Updates, Check Retractions ve Check Dependencies periyodik denetim yapar. Generate Content Drafts yetkili editörce manuel çalıştırılır.

GitHub Secrets bölümünde NCBI_API_KEY ve NCBI_EMAIL, isteğe bağlı olarak CROSSREF_EMAIL tanımlanabilir. Yerel OpenAlex ve Unpaywall çalıştırmaları için OPENALEX_API_KEY ve UNPAYWALL_EMAIL kullanılır. Otomatik PR için depo ayarlarında Actions'ın PR oluşturma izni gerekli olabilir. PR'ın diğer CI iş akışlarını tetiklemesi gerekiyorsa sınırlı GitHub App ya da fine-grained token secret olarak AUTOMATION_PR_TOKEN eklenir.

## İsteğe bağlı AI

`AI_PROVIDER` değerleri openai, anthropic, gemini, compatible ve ollama. `AI_MODEL` erişilebilir model kimliğidir. `AI_ENDPOINT` compatible için gereklidir ve diğerlerinde isteğe bağlıdır. Kimlik doğrulaması gereken sağlayıcılarda `AI_API_KEY` GitHub secret olarak tanımlanır. Yerel Ollama HTTP için loopback adresi kullanılır. GitHub runner üzerinde yerel model ayrıca başlatılmalıdır.

`editorial/evidence/` içinde benzersiz kimlik, HTTPS URL, `excerpt`, `license` ve `reuseApproved: true` alanlarıyla `sources` dizisi hazırlayın. Kullanım izinlerini bağımsız doğrulayın. `python scripts/draft.py editorial/evidence/dosya.json` taslağı editorial/drafts altında oluşturur. Taslak oluşturma iş akışı dışında platform API anahtarı olmadan çalışır.
