import { existsSync } from "node:fs";
import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const roomName = `E2E ${Date.now()}`;
const names = ["Ana", "Beto", "Carla"];

let browser: Browser;
let adminContext: BrowserContext;
let adminPage: Page;
let slug = "";

const participantSessions: { name: string; context: BrowserContext; page: Page }[] = [];

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ browser: fixtureBrowser }) => {
  browser = fixtureBrowser;
  adminContext = await browser.newContext();
  adminPage = await adminContext.newPage();
});

test.afterAll(async () => {
  for (const session of participantSessions) {
    await session.context.close();
  }

  await adminContext?.close();

  if (slug) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
    await sql`delete from rooms where slug = ${slug}`;
    await sql.end();
  }
});

test("crea la sala y entra al panel", async () => {
  await adminPage.goto("/crear");
  await adminPage.getByLabel("Nombre de la sala").fill(roomName);
  await adminPage.getByLabel("Tu nombre").fill("Ana");
  await adminPage.getByLabel("Monto mínimo por persona").fill("500");
  await adminPage.getByRole("button", { name: "Crear sala" }).click();

  await expect(adminPage).toHaveURL(/\/admin\/[a-z0-9]+$/);
  slug = new globalThis.URL(adminPage.url()).pathname.split("/").pop()!;

  await expect(adminPage.getByRole("heading", { name: roomName })).toBeVisible();
  await expect(adminPage.getByText("Lista abierta").first()).toBeVisible();
});

test("agrega a las demás personas y cada una reclama su link", async () => {
  for (const name of names.slice(1)) {
    await adminPage.getByLabel("Nombre de la persona").fill(name);
    await adminPage.getByRole("button", { name: "Agregar", exact: true }).click();

    await expect(adminPage.getByText(name).first()).toBeVisible();

    const link = adminPage.locator("code").filter({ hasText: "/entrar/" }).first();
    await expect(link).toBeVisible();

    const href = (await link.textContent()) ?? "";
    expect(href).toContain("/entrar/");

    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(href);

    await expect(page).toHaveURL(new RegExp(`/sala/${slug}$`));
    await expect(page.getByText("Todavía no hay papel")).toBeVisible();

    participantSessions.push({ name, context, page });
  }

  await adminPage.reload();
  await expect(adminPage.getByText("Reclamaron").first()).toBeVisible();
  await expect(adminPage.getByText("Sin reclamar")).toHaveCount(0);
});

test("cierra la lista y sortea", async () => {
  await adminPage.getByRole("button", { name: "Cerrar lista" }).click();
  await adminPage.getByRole("button", { name: "Sortear" }).click();

  await expect(adminPage.getByRole("checkbox")).toHaveCount(0);
  await adminPage
    .getByRole("button", { name: "Hacer el sorteo" })
    .click();

  await expect(adminPage.getByText("Sorteo sellado").first()).toBeVisible();
});

test("cada quien ve un papel distinto y nunca el suyo", async () => {
  const receivers = new Map<string, string>();

  for (const session of participantSessions) {
    await session.page.goto(`/sala/${slug}`);
    await expect(session.page.getByTestId("receiver-name")).toBeVisible();

    const receiver = (await session.page.getByTestId("receiver-name").textContent())?.trim() ?? "";
    expect(receiver.length).toBeGreaterThan(0);
    expect(receiver).not.toBe(session.name);
    receivers.set(session.name, receiver);
  }

  expect(new Set(receivers.values()).size).toBe(participantSessions.length);
});

test("el panel del organizador no expone el mapa", async () => {
  await adminPage.goto(`/admin/${slug}`);
  await expect(adminPage.getByText("Sorteo sellado").first()).toBeVisible();
  await expect(adminPage.getByText("Le regalas a")).toHaveCount(0);
  await expect(adminPage.getByTestId("receiver-name")).toHaveCount(0);
});

test("un visitante sin cookie ve la sala pública y no el mapa", async () => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(`/sala/${slug}`);
  await expect(page.getByRole("heading", { name: roomName })).toBeVisible();
  await expect(page.getByText("Carla").first()).toBeVisible();
  await expect(page.getByText("Le regalas a")).toHaveCount(0);
  await expect(page.getByTestId("receiver-name")).toHaveCount(0);

  await context.close();
});
