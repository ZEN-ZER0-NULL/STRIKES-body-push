// @ts-check
const { test, expect } = require("@playwright/test");

/** Öffnet die App mit kurzen Zeiten und merkt sich Anfragen nach außen und Fehler. */
async function open(page, settings) {
  const external = [];
  const errors = [];
  page.on("request", r => { if (!r.url().startsWith("http://localhost:4173/")) external.push(r.url()); });
  page.on("pageerror", e => errors.push(e.message));
  if (settings) {
    await page.addInitScript(s => {
      if (!localStorage.getItem("strikes.v1")) localStorage.setItem("strikes.v1", JSON.stringify({ settings: s, days: {}, xp: 0, badges: {} }));
    }, settings);
  }
  await page.goto("index.html");
  await expect(page.locator("#streakBanner")).toBeVisible();
  return { external, errors };
}

/** Klickt einen Durchgang mit „Weiter“ bis zum Ende durch. */
async function clickThrough(page) {
  for (let i = 0; i < 40 && await page.locator("#view-session").isVisible(); i++) await page.click("#btnNext");
  await expect(page.locator("#view-done")).toBeVisible();
}

test("Zwei Durchgänge ergeben einen vollen Tag und eine Streak", async ({ page }) => {
  const { external, errors } = await open(page);
  await page.click("#btnStart");
  await expect(page.locator("#sesTitle")).toHaveText("Ergometer");
  await clickThrough(page);
  await expect(page.locator("#doneText")).toContainText("1 von 2");
  await page.click("#btnDoneHome");
  await page.click("#btnStart");
  await clickThrough(page);
  await expect(page.locator("#doneText")).toContainText("Tag zählt");
  await page.click("#btnDoneHome");
  await expect(page.locator(".streak-num b")).toHaveText("1");
  await page.click(".tabbar [data-view=calendar]");
  await expect(page.locator(".cal-day.today")).toHaveClass(/full/);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test("Mini-Modus zählt und wird im Kalender anders markiert", async ({ page }) => {
  await open(page);
  await page.click("#btnMini");
  await clickThrough(page);
  await expect(page.locator("#doneText")).toContainText("Tag zählt");
  await page.click("#btnDoneHome");
  await page.click(".tabbar [data-view=calendar]");
  await expect(page.locator(".cal-day.today")).toHaveClass(/mini/);
  await page.click(".tabbar [data-view=badges]");
  await expect(page.locator(".badge.got", { hasText: "Trotzdem gemacht" })).toBeVisible();
});

test("Timer wechselt automatisch, mit Seitenwechsel", async ({ page }) => {
  await open(page, {
    ergoMinutes: 0, restSeconds: 0, switchSeconds: 1, secPerRep: 2, breathSeconds: 0,
    exercises: { kniebeuge: { on: false }, wadenheben: { on: false }, seitheben: { on: true, reps: 1 }, beinbeuger: { on: false }, zehenheben: { on: false }, wandsitz: { on: false }, wandliegestuetz: { on: false } },
  });
  await page.click("#btnStart");
  await expect(page.locator("#sesTitle")).toContainText("links");
  await expect(page.locator("#sesTitle")).toHaveText("Seitenwechsel", { timeout: 4000 });
  await expect(page.locator("#sesTitle")).toContainText("rechts", { timeout: 4000 });
  await expect(page.locator("#view-done")).toBeVisible({ timeout: 4000 });
});

test("Einstellungen werden gespeichert", async ({ page }) => {
  await open(page);
  await page.click(".tabbar [data-view=settings]");
  await page.locator('.step[data-path="ergoMinutes"][data-d="1"]').click();
  await page.reload();
  await page.click(".tabbar [data-view=settings]");
  await expect(page.locator('input[data-path="ergoMinutes"]')).toHaveValue("8");
});

test("Offline nutzbar über den Service Worker, keine Cookies", async ({ page, context }) => {
  await open(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#streakBanner")).toBeVisible();
  expect(await context.cookies()).toEqual([]);
});

test("Kugelhantel-Block nur, wenn eingeschaltet", async ({ page }) => {
  await open(page);
  await expect(page.locator("#routineList")).not.toContainText("Kugelhantel");
  await page.click(".tabbar [data-view=settings]");
  await page.locator('input[data-path="kbMode"]').check({ force: true });
  await page.click(".tabbar [data-view=home]");
  await expect(page.locator("#routineList")).toContainText("Kreuzheben mit Kugelhantel");
  await expect(page.locator("#routineList")).toContainText("12 kg");
  await expect(page.locator("#routineList")).not.toContainText("Goblet Squat");
});
