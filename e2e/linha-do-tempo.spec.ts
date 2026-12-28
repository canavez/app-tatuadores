import { expect, test } from "@playwright/test";
import { agendar, criarCliente, dataSorteada, nomeUnico } from "./ajuda";

test("dia em linha do tempo: horário livre abre a nova sessão já preenchida", async ({ page }) => {
  const cliente = nomeUnico("Vera");
  await criarCliente(page, cliente);
  const data = dataSorteada();
  await agendar(page, { cliente, data, inicio: "10:00", fim: "12:00", novaTatuagem: "Serpente" });
  await expect(page.getByRole("heading", { name: "10:00 – 12:00" })).toBeVisible();

  // Horário de trabalho padrão: 9h às 20h.
  await page.goto(`/agenda?dia=${data}`);
  await expect(page.getByRole("link", { name: "Livre · 09:00 – 10:00" })).toBeVisible();
  await page.getByRole("link", { name: "Livre · 12:00 – 20:00" }).click();

  await expect(page.getByLabel("Início")).toHaveValue("12:00");
  await expect(page.getByLabel("2 h")).toBeChecked();
  await expect(page.getByText("Termina às 14:00")).toBeVisible();

  // Trocar a duração recalcula o término.
  await page.getByText("3 h", { exact: true }).click();
  await expect(page.getByText("Termina às 15:00")).toBeVisible();

  await page.getByLabel("Cliente").selectOption({ label: cliente });
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("heading", { name: "12:00 – 15:00" })).toBeVisible();

  await page.goto(`/agenda?dia=${data}`);
  await expect(page.getByRole("link", { name: "Livre · 15:00 – 20:00" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Livre · 12:00/ })).toHaveCount(0);
});

test("mês mostra as sessões e troca de mês pelas setas", async ({ page }) => {
  const cliente = nomeUnico("Iris");
  await criarCliente(page, cliente);
  const data = dataSorteada();
  await agendar(page, { cliente, data, inicio: "10:00", fim: "12:00", novaTatuagem: "Cometa" });
  await expect(page.getByRole("heading", { name: "10:00 – 12:00" })).toBeVisible();

  await page.goto(`/agenda?dia=${data}`);
  const titulo = page.getByRole("heading", { level: 1 });
  const mes = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" });
  const nomeDoMes = (d: string) => mes.format(new Date(`${d}T00:00:00Z`)).replace(/^./, (c) => c.toUpperCase());
  await expect(titulo).toHaveText(nomeDoMes(data));

  // O dia escolhido fica marcado e mostra que tem sessão.
  const escolhido = page.locator('[aria-current="date"]');
  await expect(escolhido).toHaveCount(1);
  await expect(escolhido).toHaveAccessibleName(/1 sessão$/);

  // A lista começa no dia escolhido, com a sessão dele.
  await expect(page.getByRole("link", { name: /10:00\s*12:00.*Cometa/ })).toBeVisible();

  // A seta vai para o dia 1 do próximo mês.
  const d = new Date(`${data.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  const proximo = d.toISOString().slice(0, 10);
  await page.getByRole("link", { name: "Próximo mês" }).click();
  await expect(titulo).toHaveText(nomeDoMes(proximo));

  // Tocar num dia do mês escolhe ele.
  const dia15 = `${proximo.slice(0, 7)}-15`;
  const rotulo = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
  await page.getByRole("link", { name: new RegExp(`^${rotulo.format(new Date(`${dia15}T00:00:00Z`))}`) }).click();
  await expect(page).toHaveURL(new RegExp(`dia=${dia15}$`));
});
