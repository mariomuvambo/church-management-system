import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import type { FinanceDashboard, FinancialGoal } from "./finance";
import { formatDate, formatMoney } from "../utils/format";

const MONTHS = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

// Evita que um "<" numa descrição estrague o documento
const esc = (v: unknown) =>
    String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const money = (v: unknown) => esc(formatMoney(v));

type Input = {
    dashboard: FinanceDashboard;
    goals: FinancialGoal[];
    generatedBy?: string;
    parishName?: string;
};

export function buildFinancialReportHtml({ dashboard: d, goals, generatedBy, parishName = "Paróquia Digital" }: Input) {
    const { month, year } = d.period;
    const s = d.summary;
    const balance = Number(s.balance);
    const now = new Date();

    const categories = d.categories.length
        ? d.categories
              .map(
                  (c) => `
            <tr>
              <td>${esc(c.name)}</td>
              <td class="num">${money(c.amount)}</td>
              <td class="num">${Math.round(c.percentage)}%</td>
            </tr>`
              )
              .join("")
        : `<tr><td colspan="3" class="empty">Sem despesas neste mês.</td></tr>`;

    const latest = (d.latest_expenses as any[]).length
        ? (d.latest_expenses as any[])
              .map(
                  (e) => `
            <tr>
              <td>${esc(formatDate(e.date))}</td>
              <td>${esc(e.description)}</td>
              <td>${esc(e.category?.name)}</td>
              <td class="num neg">−${money(e.amount)}</td>
            </tr>`
              )
              .join("")
        : `<tr><td colspan="4" class="empty">Sem despesas neste mês.</td></tr>`;

    const evolution = d.monthly_evolution
        .map((r) => {
            const [y, m] = r.month.split("-").map(Number);
            const b = Number(r.income) - Number(r.expenses);
            return `
            <tr>
              <td>${SHORT[m - 1]} ${y}</td>
              <td class="num pos">${money(r.income)}</td>
              <td class="num neg">${money(r.expenses)}</td>
              <td class="num ${b < 0 ? "neg" : "pos"}">${money(b)}</td>
            </tr>`;
        })
        .join("");

    const goalsRows = goals.length
        ? goals
              .map((g) => {
                  const pct = Number(g.target_amount) > 0 ? Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100) : 0;
                  return `
            <tr>
              <td>${esc(g.title)}${g.deadline ? `<div class="small">Prazo: ${esc(formatDate(g.deadline))}</div>` : ""}</td>
              <td class="num">${money(g.current_amount)}</td>
              <td class="num">${money(g.target_amount)}</td>
              <td class="num">
                ${Math.round(pct)}%
                <div class="track"><div class="fill" style="width:${pct}%"></div></div>
              </td>
            </tr>`;
              })
              .join("")
        : `<tr><td colspan="4" class="empty">Nenhuma meta ativa.</td></tr>`;

    return `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="utf-8">
<style>
  @page { margin: 22mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, "Times New Roman", serif; color: #2B1B17; font-size: 11pt; margin: 0; }
  .sans { font-family: Arial, Helvetica, sans-serif; }
  header { text-align: center; border-bottom: 3px solid #C9A24A; padding-bottom: 12px; margin-bottom: 18px; }
  .cross { color: #C9A24A; font-size: 20pt; line-height: 1; }
  h1 { font-size: 20pt; margin: 6px 0 2px; color: #4A0E1C; }
  .period { font-family: Arial, sans-serif; font-size: 10pt; color: #7A6A5A; letter-spacing: 1px; text-transform: uppercase; }
  h2 { font-size: 13pt; color: #4A0E1C; margin: 22px 0 8px; border-bottom: 1px solid #E6DCCB; padding-bottom: 4px; }
  .cards { display: flex; gap: 10px; }
  .card { flex: 1; border: 1px solid #E6DCCB; border-radius: 8px; padding: 10px 12px; }
  .card .label { font-family: Arial, sans-serif; font-size: 9pt; color: #7A6A5A; }
  .card .value { font-family: Arial, sans-serif; font-size: 15pt; font-weight: bold; margin-top: 3px; }
  table { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 9.5pt; }
  th { text-align: left; background: #FAF6EE; color: #4A0E1C; padding: 7px 8px; border-bottom: 1.5px solid #C9A24A; }
  td { padding: 7px 8px; border-bottom: 1px solid #F1ECE4; vertical-align: top; }
  .num { text-align: right; white-space: nowrap; }
  .pos { color: #2F6B4F; }
  .neg { color: #B3261E; }
  .empty { text-align: center; color: #9A8B7B; padding: 12px; }
  .small { font-size: 8pt; color: #9A8B7B; margin-top: 2px; }
  .track { height: 5px; background: #F1ECE4; border-radius: 3px; margin-top: 4px; }
  .fill { height: 5px; background: #C9A24A; border-radius: 3px; }
  footer { margin-top: 30px; padding-top: 10px; border-top: 1px solid #E6DCCB; font-family: Arial, sans-serif; font-size: 8.5pt; color: #9A8B7B; }
  .signatures { display: flex; gap: 40px; margin-top: 40px; font-family: Arial, sans-serif; font-size: 9pt; color: #7A6A5A; }
  .signatures div { flex: 1; border-top: 1px solid #7A6A5A; padding-top: 6px; text-align: center; }
</style>
</head>
<body>
  <header>
    <div class="cross">&#10013;</div>
    <h1>${esc(parishName)}</h1>
    <div class="period">Relatório financeiro · ${MONTHS[month - 1]} de ${year}</div>
  </header>

  <h2>Resumo do mês</h2>
  <div class="cards">
    <div class="card"><div class="label">Receitas (contribuições)</div><div class="value pos">${money(s.income)}</div></div>
    <div class="card"><div class="label">Despesas</div><div class="value neg">${money(s.expenses)}</div></div>
    <div class="card"><div class="label">Saldo do mês</div><div class="value ${balance < 0 ? "neg" : "pos"}">${money(s.balance)}</div></div>
  </div>

  <h2>Evolução dos últimos 6 meses</h2>
  <table>
    <tr><th>Mês</th><th class="num">Receitas</th><th class="num">Despesas</th><th class="num">Saldo</th></tr>
    ${evolution}
  </table>

  <h2>Despesas por categoria</h2>
  <table>
    <tr><th>Categoria</th><th class="num">Valor</th><th class="num">%</th></tr>
    ${categories}
  </table>

  <h2>Últimas despesas do mês</h2>
  <table>
    <tr><th>Data</th><th>Descrição</th><th>Categoria</th><th class="num">Valor</th></tr>
    ${latest}
  </table>

  <h2>Metas ativas</h2>
  <table>
    <tr><th>Meta</th><th class="num">Juntado</th><th class="num">Objetivo</th><th class="num">Progresso</th></tr>
    ${goalsRows}
  </table>

  <div class="signatures">
    <div>O Tesoureiro</div>
    <div>O Pároco</div>
  </div>

  <footer>
    Gerado em ${esc(formatDate(now.toISOString()))} às ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}
    ${generatedBy ? ` por ${esc(generatedBy)}` : ""} · Documento para prestação de contas da comunidade.
  </footer>
</body>
</html>`;
}

/** Gera o PDF e abre a janela para partilhar (WhatsApp, email, imprimir, guardar). */
export async function exportFinancialReportPdf(input: Input) {
    const html = buildFinancialReportHtml(input);
    const { uri } = await Print.printToFileAsync({ html });

    if (await Sharing.isAvailableAsync()) {
        const { month, year } = input.dashboard.period;
        await Sharing.shareAsync(uri, {
            mimeType: "application/pdf",
            dialogTitle: `Relatório financeiro · ${MONTHS[month - 1]} ${year}`,
            UTI: "com.adobe.pdf",
        });
    } else {
        // Sem partilha disponível (ex.: web): abre a janela de impressão
        await Print.printAsync({ html });
    }
}