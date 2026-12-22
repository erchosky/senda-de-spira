import { expect, test } from "@playwright/test";

const routes = [
  "dashboard",
  "guide",
  "steps",
  "missables",
  "route",
  "museum",
  "collections",
  "blitzball",
  "arena",
  "postgame",
  "record",
  "sources",
];

function monitor(page) {
  const failures = [];
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => failures.push(`page: ${error.message}`));
  page.on("response", (response) => {
    if (response.url().startsWith("http://127.0.0.1:4173") && response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  return failures;
}

test("portada, índice y todas las rutas cargan sin errores ni recursos rotos", async ({ page }) => {
  const failures = monitor(page);
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Senda de Spira");
  await expect(page.locator("#chapter-select option")).toHaveCount(17);
  await expect(page.locator("#app-navigation a")).toHaveCount(routes.length);

  for (const route of routes) {
    await page.locator(`#app-navigation a[href="#/${route}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#/${route}$`));
    await expect(page.locator("#app-main section").first()).toBeVisible();
  }

  expect(failures).toEqual([]);
});

test("el buscador localiza individualmente los quince controles críticos", async ({ page }) => {
  await page.goto("/#/route");
  const search = page.locator('[data-filter="query"]');
  const queries = [
    "destrucción de Besaid",
    "Energy Blast de Valefor",
    "destrucción de Kilika",
    "torneo obligatorio de Blitzball",
    "destrucción de Djose",
    "destrucción de Macalania",
    "Diccionario Al Bhed 19",
    "Diccionario Al Bhed 22",
    "destrucción de Bevelle",
    "Magic Counter Buckler",
    "Durren",
    "Hablar con Wantz",
    "Tidus conseguir Sun Crest",
    "No Encounters de Geosgaeno",
    "12 cofres de las Ruinas Omega",
  ];

  for (const query of queries) {
    await search.fill(query);
    await expect(page.locator(".task-card").first(), query).toBeVisible();
  }
});

test("checklist, favorito, tema y última ruta persisten tras recarga inmediata", async ({ page }) => {
  await page.goto("/#/route");
  const search = page.locator('[data-filter="query"]');
  await search.fill("Recibir 2 Pociones por las entradas");
  await expect(page.locator(".result-count")).toContainText("Mostrando 1 de 1 tareas");
  const card = page.locator('article.task-card[data-task-id="route-zanarkand-ticket-potions"]');
  await expect(card).toBeVisible();
  await expect(card.locator("h3")).toHaveText("Recibir 2 Pociones por las entradas");
  await card.locator('[data-action="favorite"]').click();
  await expect(card.locator('[data-action="favorite"]')).toHaveAttribute("aria-pressed", "true");
  await card.locator('[data-action="task-toggle"]').click();
  await expect(card.locator('[data-action="task-toggle"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("#theme-select").selectOption("light");

  await page.reload();
  await expect(page).toHaveURL(/#\/route$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.locator('article.task-card[data-task-id="route-zanarkand-ticket-potions"] [data-action="favorite"]'),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.locator('article.task-card[data-task-id="route-zanarkand-ticket-potions"] [data-action="task-toggle"]'),
  ).toHaveAttribute("aria-pressed", "true");
});

test("exportación, importación válida y rechazo seguro de archivo corrupto", async ({ page }) => {
  await page.goto("/#/route");
  await page.locator('[data-filter="query"]').fill("Recibir 2 Pociones por las entradas");
  await expect(page.locator(".result-count")).toContainText("Mostrando 1 de 1 tareas");
  const ticketTask = page.locator('article.task-card[data-task-id="route-zanarkand-ticket-potions"]');
  await expect(ticketTask).toBeVisible();
  await ticketTask.locator('[data-action="task-toggle"]').click();
  await expect(ticketTask.locator('[data-action="task-toggle"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('#app-navigation a[href="#/sources"]').click();

  const downloadPromise = page.waitForEvent("download");
  await page.locator('[data-action="export"]').click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  let exported = "";
  for await (const chunk of stream) exported += chunk.toString();
  const parsed = JSON.parse(exported);
  await expect(page.locator("[data-last-backup]")).not.toContainText("Todavía no creada");
  expect(parsed.schemaVersion).toBe(5);
  expect(parsed.statuses["route-zanarkand-ticket-potions"]).toBe("done");

  await page.locator("#progress-file").setInputFiles({
    name: "corrupto.json",
    mimeType: "application/json",
    buffer: Buffer.from("{no-es-json"),
  });
  await expect(page.locator(".toast").last()).toContainText("copia JSON válida");

  const valid = {
    ...parsed,
    statuses: { "route-zanarkand-ticket-potions": "available", "primer-22": "done" },
    favorites: ["primer-22"],
    preferences: { ...parsed.preferences, theme: "dark" },
  };
  await page.locator("#progress-file").setInputFiles({
    name: "restauracion.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(valid)),
  });
  await expect(page.locator(".toast").last()).toContainText("copia automática");
  const recoveryKeys = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.includes("-pre-import-")),
  );
  expect(recoveryKeys.length).toBeGreaterThan(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("senda-spira-vanilla-v4")).statuses["primer-22"]),
  ).toBe("done");
});

test("una actualización desde el esquema v4 conserva el progreso existente", async ({ page }) => {
  await page.goto("/#/route");
  // La sección visitada se guarda con un pequeño retraso: se espera para que no pise los datos de prueba.
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("senda-spira-vanilla-v4") || "{}").lastRoute))
    .toBe("route");
  await page.evaluate(() => {
    localStorage.setItem(
      "senda-spira-vanilla-v4",
      JSON.stringify({
        schemaVersion: 4,
        chapter: 1,
        statuses: { "route-zanarkand-ticket-potions": "done" },
        captures: {},
        filters: {
          query: "Recibir 2 Pociones por las entradas",
          category: "Todas",
          state: "all",
          warningsOnly: false,
        },
        history: [],
        notes: "Progreso anterior",
      }),
    );
  });

  await page.reload();
  await expect(page.locator(".result-count")).toContainText("Mostrando 1 de 1 tareas");
  await expect(
    page.locator('article.task-card[data-task-id="route-zanarkand-ticket-potions"] [data-action="task-toggle"]'),
  ).toHaveAttribute("aria-pressed", "true");
  const leer = () => page.evaluate(() => JSON.parse(localStorage.getItem("senda-spira-vanilla-v4")));
  await expect.poll(async () => (await leer()).schemaVersion).toBe(5);
  const migrated = await leer();
  expect(migrated.statuses["route-zanarkand-ticket-potions"]).toBe("done");
  expect(migrated.notes).toBe("Progreso anterior");
});

test("la navegación por teclado muestra un foco inequívoco desde el primer salto", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.keyboard.press(testInfo.project.name === "webkit" ? "Alt+Tab" : "Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
});

test("la PWA abre y navega por todas las secciones sin conexión tras la primera carga", async ({
  page,
  context,
}, testInfo) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }),
      );
  });

  if (testInfo.project.name === "webkit") {
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const cache = await caches.open(keys.find((key) => key.startsWith("senda-spira-")) || "");
      return {
        keys,
        shell: Boolean(await cache.match("./index.html")),
        routeData: Boolean(await cache.match("./data/metadata.json")),
      };
    });
    expect(cached.keys.some((key) => key.startsWith("senda-spira-"))).toBe(true);
    expect(cached.shell).toBe(true);
    expect(cached.routeData).toBe(true);
    return;
  }

  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator("h1")).toContainText("Senda de Spira");
    for (const route of routes) {
      await page.locator(`#app-navigation a[href="#/${route}"]`).click();
      await expect(page.locator("#app-main section").first()).toBeVisible();
    }
  } finally {
    await context.setOffline(false);
  }
});

test("los anchos representativos no producen scroll horizontal global", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Matriz responsive ejecutada una vez en Chromium.");
  const widths = [320, 375, 390, 430, 768, 820, 1024, 1180, 1366, 1440];
  await page.goto("/#/route");
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document, `${width}px document`).toBeLessThanOrEqual(1);
    expect(overflow.body, `${width}px body`).toBeLessThanOrEqual(1);
  }

  await page.locator('#app-navigation a[href="#/sources"]').click();
  await page.setViewportSize({ width: 320, height: 844 });
  await expect(page.locator("#progress-file")).toBeAttached();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(1);
  expect(await page.locator('[data-filter="query"]').count()).toBe(0);
});

test("los campos táctiles evitan zoom involuntario y el diálogo cabe en pantalla", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/route");
  const size = await page.locator('[data-filter="query"]').evaluate((node) => getComputedStyle(node).fontSize);
  expect(Number.parseFloat(size)).toBeGreaterThanOrEqual(16);

  await page.locator('#app-navigation a[href="#/sources"]').click();
  await page.locator('[data-action="reset"]').click();
  const box = await page.locator("#app-dialog").boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
});

test("cerrar una pestaña antigua no pisa el progreso hecho en otra", async ({ context }) => {
  const antigua = await context.newPage();
  await antigua.goto("/#/route");
  await expect(antigua.locator(".result-count")).toBeVisible();
  await antigua.waitForTimeout(400);

  const reciente = await context.newPage();
  await reciente.goto("/#/route");
  const boton = reciente.locator('article.task-card [data-action="task-toggle"]').first();
  await boton.click();
  await expect(boton).toHaveAttribute("aria-pressed", "true");
  const leer = () => reciente.evaluate(() => JSON.parse(localStorage.getItem("senda-spira-vanilla-v4")).statuses);
  const antes = await leer();

  await antigua.reload();
  expect(await leer()).toEqual(antes);
});
