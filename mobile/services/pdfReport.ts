import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export const generateFinancialPDF = async (
  report: any
) => {

  const categoriesHtml =
    report.by_category?.map(
      (item: any) => `
        <tr>
          <td>${item.category_name}</td>
          <td>${item.total} MT</td>
        </tr>
      `
    ).join("") || "";

  const html = `
    <html>
      <body style="font-family: Arial; padding:20px;">
        
        <h1>
          Relatório Financeiro
        </h1>

        <p>
          Mês: ${report.month || "-"}
        </p>

        <p>
          Ano: ${report.year || "-"}
        </p>

        <hr />

        <h2>Resumo</h2>

        <p>
          Receita:
          <strong>
            ${report.income} MT
          </strong>
        </p>

        <p>
          Despesas:
          <strong>
            ${report.expenses} MT
          </strong>
        </p>

        <p>
          Saldo:
          <strong>
            ${report.balance} MT
          </strong>
        </p>

        <h2>
          Despesas por Categoria
        </h2>

        <table
          border="1"
          cellspacing="0"
          cellpadding="8"
          width="100%"
        >
          <tr>
            <th>Categoria</th>
            <th>Total</th>
          </tr>

          ${categoriesHtml}

        </table>

      </body>
    </html>
  `;

  const { uri } =
    await Print.printToFileAsync({
      html,
    });

  await Sharing.shareAsync(uri);
};