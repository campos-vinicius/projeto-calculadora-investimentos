const isNoEmptyArray = (array) => {
  return Array.isArray(array) && array.length > 0;
};

export const createTable = (columnsArray, dataArray, tableId) => {
  if (!isNoEmptyArray(columnsArray) || !isNoEmptyArray(dataArray) || !tableId) {
    throw new Error(
      "Arrays inválidos para a tabela, certifique-se de que todos os dados inseridos estejam em conformidade.",
    );
  }

  const tableElement = document.getElementById(tableId);
  if (!tableElement || tableElement.tagName !== "TABLE") {
    throw new Error(
      "A tabela referenciada não consta na página ou não é uma tabela, tente novamente.",
    );
  }

  createTableHeader(columnsArray, tableElement);
  createTableBody(tableElement, dataArray, columnsArray);
};

function createTableHeader(columnsArray, tableReference) {
  const tableHeaderReference =
    tableReference.querySelector("thead") ?? document.createElement("thead");

  const tr = document.createElement("tr");

  ["bg-blue-900", "text-slate-200", "top-0", "sticky"].forEach((cssClass) =>
    tr.classList.add(cssClass),
  );
  columnsArray.forEach((element) => {
    const th = document.createElement("th");
    th.className = "text-center";
    // Ajuste "element.columnLabel" para o nome da propriedade que guarda o título da coluna
    th.textContent = element.columnLabel ?? element;

    tr.appendChild(th);
  });

  tableHeaderReference.appendChild(tr);
  tableReference.appendChild(tableHeaderReference);
}

function createTableBody(tableReference, tableItems, columnsArray) {
  const tableBodyReference =
    tableReference.querySelector("tbody") ?? document.createElement("tbody");

  // 1. Adicionado .entries() para pegar índice e item
  for (const [itemIndex, tableItem] of tableItems.entries()) {
    const tableRow = document.createElement("tr");

    // 2. Removido o espaço extra em "bg-blue-200"
    if (itemIndex % 2 !== 0) {
      tableRow.classList.add("bg-blue-200");
    }

    for (const tableColumn of columnsArray) {
      const formatFn = tableColumn.format ?? ((info) => info);
      tableRow.innerHTML += `<td class="text-center">${formatFn(tableItem[tableColumn.acessor])}</td>`;
      // 3. Removida a linha solta "table;"
    }

    tableBodyReference.appendChild(tableRow);
  }

  tableReference.appendChild(tableBodyReference);
}
