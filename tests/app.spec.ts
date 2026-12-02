import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("daily cards and all atlas links are reachable", async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Öğrenme Paneli" }),
  ).toBeVisible();
  await expect(page.locator(".daily")).toHaveCount(6);
  for (const link of await page
    .locator(".daily")
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLAnchorElement).href),
    )) {
    expect((await page.request.get(link)).status()).toBe(200);
  }
  await page.getByRole("button", { name: "Rastgele Keşfet" }).click();
  await expect(page).toHaveURL(/atlas\//);
});
test("accent-insensitive search, favorites and progress", async ({ page }) => {
  await page.goto("ara/");
  await page.getByRole("searchbox").fill("portegu");
  await page
    .locator(".result-grid")
    .getByRole("link", { name: /Portegü/ })
    .click();
  await page.getByRole("button", { name: "Favoriye ekle" }).click();
  await page
    .getByRole("button", { name: "Tamamlandı olarak işaretle" })
    .click();
  await page.goto("ogrenme/");
  await expect(
    page.locator("#favoriler").getByRole("link", { name: "Portegü" }),
  ).toBeVisible();
  await expect(page.locator("#summary")).toContainText("1 / 5");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "JSON indir" }).click();
  expect((await download).suggestedFilename()).toBe("scrubatlas-ogrenme.json");
});
test("mobile tap placement and simulator feedback", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByRole("button", { name: "Menü", exact: true }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Masa Simülatörü" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Masa Simülatörü" }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Zorluk" }).selectOption("3");
  await page.getByRole("button", { name: "Mayo makası", exact: true }).click();
  await page
    .getByRole("button", { name: "Mayo Masası alanına taşı", exact: true })
    .click();
  await expect(page.locator('[data-items="mayo"]')).toContainText(
    "Mayo makası",
  );
  await page.getByRole("button", { name: "Yerleşimi değerlendir" }).click();
  await expect(page.locator("#sim-score")).toContainText("8 / 100");
});
test("quiz answers are scored and review cards reveal explanations", async ({
  page,
}) => {
  await page.goto("sinav/");
  for (let i = 0; i < 3; i++) {
    await page.locator("#options button").first().click();
    await expect(page.locator("#feedback").getByRole("link")).toHaveAttribute(
      "href",
      /who.int/,
    );
    await page.getByRole("button", { name: "Sonraki" }).click();
  }
  await expect(page.locator("#quiz-info")).toContainText("/ 3 doğru");
  await page.getByRole("button", { name: "Günlük tekrar kartları" }).click();
  await page.getByRole("button", { name: "Yanıtı göster" }).click();
  await expect(page.getByRole("button", { name: "Hatırladım" })).toBeVisible();
});
test("clinical drafts stay outside public routes and cached pages work offline", async ({
  page,
  context,
}) => {
  await page.goto("./");
  expect(
    (await page.request.get("atlas/procedures/karpal-tunel/")).status(),
  ).toBe(404);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto("simulator/");
  await expect(
    page.getByRole("heading", { name: "Masa Simülatörü" }),
  ).toBeVisible();
});
test("home accessibility smoke check", async ({ page }) => {
  await page.goto("./");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});
test("full-text search and comparison", async ({ page }) => {
  await page.goto("ara/");
  await page.getByRole("searchbox").fill("yürürlük");
  await expect(
    page
      .locator(".result-grid")
      .getByRole("link", { name: /Kontrol listesi sürümünü/ }),
  ).toBeVisible();
  await page.goto("atlas/sutures/");
  await expect(page.locator("#compare-rows")).toContainText("Monofilament");
  await page
    .locator("#compare-two")
    .selectOption(await page.locator("#compare-one").inputValue());
  await expect(page.locator("#compare-info")).toContainText(
    "iki farklı içerik",
  );
});
test("anticipation accepts multiple responses with reasons", async ({
  page,
}) => {
  await page.goto("ongoru/");
  const active = page.locator("form:visible");
  await active.getByRole("checkbox").nth(0).check();
  await active.getByRole("checkbox").nth(1).check();
  await active.getByRole("button", { name: "Yanıtları değerlendir" }).click();
  await expect(active.getByRole("status")).toContainText("3 / 3");
  await expect(active.locator("[data-reason]").first()).toBeVisible();
});
test("device data restores and theme survives reload", async ({ page }) => {
  await page.goto("ogrenme/");
  await page
    .locator("#import")
    .setInputFiles({
      name: "kayit.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        JSON.stringify({
          goal: 12,
          read: ["glossary/portegu"],
          favorites: ["glossary/portegu"],
        }),
      ),
    });
  await page.getByRole("button", { name: "Geri yükle ve değiştir" }).click();
  await expect(page.locator("#summary")).toContainText("1 / 12");
  await page.getByRole("button", { name: "Temayı değiştir" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.locator("#favoriler").getByRole("link", { name: "Portegü" }),
  ).toBeVisible();
});
test("desktop drag placement and matching exercise", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto("simulator/");
  const item = page.getByRole("button", { name: "Sütür paketi", exact: true });
  const target = page.locator('[data-zone="suture"]');
  await item.hover();
  const bounds = (await target.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(bounds.x + 25, bounds.y + 15, { steps: 12 });
  await page.mouse.move(bounds.x + 30, bounds.y + 22);
  await page.mouse.up();
  await expect(page.locator('[data-items="suture"]')).toContainText(
    "Sütür paketi",
  );
  await page.goto("eslestirme/");
  const form = page.locator("form").first();
  for (let i = 0; i < 3; i++)
    await form.getByRole("combobox").nth(i).selectOption(String(i));
  await form.getByRole("button", { name: "Kontrol et" }).click();
  await expect(form.getByRole("status")).toContainText("3 / 3 doğru");
});

test("3D anatomy opens from the case and renders layer and view changes", async ({ page }) => {
  await page.goto("atlas/procedures/karpal-tunel-kaynak/");
  await page.getByRole("link", { name: "Karpal tüneli 3B incele" }).click();
  const canvas = page.locator("#carpal-model");
  await expect(canvas).toBeVisible();
  await page.getByRole("button", { name: "Tünel ağzı" }).click();
  await expect(page.getByRole("button", { name: "Tünel ağzı" })).toHaveAttribute("aria-pressed", "true");
  const withLigament = await canvas.screenshot();
  await page.getByRole("checkbox", { name: "Enine karpal bağ" }).uncheck();
  const withoutLigament = await canvas.screenshot();
  expect(withoutLigament.equals(withLigament)).toBe(false);
  await page.getByRole("radio", { name: /Planlanan ameliyat yaklaşımını/ }).check();
  await page.getByRole("button", { name: "Yanıtı değerlendir" }).click();
  await expect(page.locator("#anatomy-feedback")).toContainText("Doğru");
});

test("anatomy case responds to decisions, model deformation and reset", async ({ page }) => {
  await page.goto("anatomi-3b/");
  const canvas = page.locator("#carpal-model");
  await expect(canvas).toBeVisible();
  await page.getByRole("checkbox", { name: "Enine karpal bağ" }).uncheck();
  const normal = await canvas.screenshot();
  await page.locator("#pressure").fill("2");
  await expect(page.locator("#pressure-value")).toHaveText("Belirgin görsel bası");
  expect((await canvas.screenshot()).equals(normal)).toBe(false);

  const check = page.getByRole("button", { name: "Yanıtı değerlendir" });
  const next = page.getByRole("button", { name: "Sonraki aşama" });
  await page.getByRole("radio", { name: /ekipmanının aynı/ }).check();
  await check.click();
  await expect(next).toBeHidden();
  await page.getByRole("radio", { name: /Planlanan ameliyat yaklaşımını/ }).check();
  await check.click();
  await next.click();
  await page.getByRole("button", { name: "Median sinir yapısını seç" }).click();
  await expect(page.getByRole("radio", { name: "Median sinir", exact: true })).toBeChecked();
  await check.click();
  await next.click();
  await page.getByRole("radio", { name: /Endoskopik yaklaşımı tekrar/ }).check();
  await check.click();
  await page.getByRole("button", { name: "Vaka özetini göster" }).click();
  await expect(page.locator("#anatomy-feedback")).toContainText("1 yanıt yeniden denendi");
  await page.getByRole("button", { name: "Yeniden başlat" }).click();
  await expect(page.getByRole("radio", { name: /Planlanan ameliyat yaklaşımını/ })).not.toBeChecked();
});

test("human hand loads first and switches to the anatomy view", async ({ page }) => {
  await page.goto("anatomi-3b/");
  const exterior = page.getByRole("button", { name: "El ve bilek" });
  await expect(exterior).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#model-view-note")).toContainText("Yeşil halka");
  const canvas = page.locator("#carpal-model");
  const skin = await canvas.screenshot();
  const anatomy = page.getByRole("button", { name: "İç anatomi" });
  await anatomy.click();
  await expect(anatomy).toHaveAttribute("aria-pressed", "true");
  expect((await canvas.screenshot()).equals(skin)).toBe(false);
  await exterior.click();
  await expect(exterior).toHaveAttribute("aria-pressed", "true");
});
