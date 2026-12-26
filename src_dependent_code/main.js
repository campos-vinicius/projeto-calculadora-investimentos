import { generateReturnsArray } from "../src_independent_code/investimentGoals.js";
import { createTable } from "./table.js";
import { Chart } from "chart.js/auto";

const form = document.getElementById("investment-form");
const progressionChartCanvas = document.getElementById("progression");
const finalMoneyChartCanvas = document.getElementById(
  "final-money-distribution",
);

let progressionChart = null;
let finalMoneyChart = null;

const columnsArray = [
  { columnLabel: "Mês", acessor: "month" },
  {
    columnLabel: "Total Investido",
    acessor: "investedAmount",
    format: (numberInfo) => formatCurrency(numberInfo),
  },
  {
    columnLabel: "Rendimento Mensal",
    acessor: "interestReturns",
    format: (numberInfo) => formatCurrency(numberInfo),
  },
  {
    columnLabel: "Rendimento Total",
    acessor: "totalInterestReturns",
    format: (numberInfo) => formatCurrency(numberInfo),
  },
  {
    columnLabel: "Quantia Total",
    acessor: "totalAmount",
    format: (numberInfo) => formatCurrency(numberInfo),
  },
];

function resetCharts() {
  if (progressionChart) {
    progressionChart.destroy();
    progressionChart = null;
  }
  if (finalMoneyChart) {
    finalMoneyChart.destroy();
    finalMoneyChart = null;
  }
}

function clearFields() {
  form["initial-investment"].value = "";
  form["additional-investments"].value = "";
  form["profitability"].value = "";
  form["taxes"].value = "";
  form["dead-line"].value = "";

  document.querySelectorAll(".error").forEach((field) => {
    field.classList.remove("error");
    const container = field.parentElement?.parentElement;
    container?.querySelector(".error-message")?.remove();
  });

  const resultsTable = document.getElementById("results-table");
  if (resultsTable) resultsTable.innerHTML = "";

  resetCharts();
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatNumberToGraph(value) {
  return value.toFixed(2);
}

function parseNumberInput(id) {
  const raw = document.getElementById(id).value.trim().replace(",", ".");
  return raw === "" ? NaN : Number(raw);
}

function validateInput(event) {
  const input = event.target;
  if (input.value.trim() === "") return false;

  const parentElement = input.parentElement;
  const grandparentElement = parentElement?.parentElement;
  const inputValue = Number(input.value.trim().replace(",", "."));

  const isTax = input.id === "taxes";
  const isInvalid =
    Number.isNaN(inputValue) ||
    (isTax ? inputValue < 0 || inputValue > 100 : inputValue <= 0);

  const existingError = grandparentElement?.querySelector(".error-message");

  if (isInvalid) {
    parentElement.classList.add("error");
    if (!existingError && grandparentElement) {
      const p = document.createElement("p");
      p.classList.add("error-message");
      p.textContent = isTax
        ? "Insira um percentual entre 0 e 100."
        : "Insira um valor numérico maior que zero.";
      grandparentElement.appendChild(p);
    }
    return false;
  }

  parentElement.classList.remove("error");
  existingError?.remove();
  return true;
}

for (const formElement of form.elements) {
  if (formElement.tagName === "INPUT" && formElement.type === "number") {
    formElement.addEventListener("blur", validateInput);
  }
}

function renderProgression() {
  const initialValue = parseNumberInput("initial-investment");
  const additionalInvestment = parseNumberInput("additional-investments");
  const returnTimeFrame = parseNumberInput("dead-line");
  const periodDeadLine = document.getElementById("period-dead-line").value;
  const profitability = parseNumberInput("profitability");
  const timePeriod = document.getElementById("period-profitability").value;
  const taxes = parseNumberInput("taxes");

  try {
    const returnsArray = generateReturnsArray(
      initialValue,
      returnTimeFrame,
      periodDeadLine,
      additionalInvestment,
      profitability,
      timePeriod,
    );

    const finalInvestmentObject = returnsArray[returnsArray.length - 1];
    if (!finalInvestmentObject) return;

    resetCharts();
    createTable(columnsArray, returnsArray, "results-table");

    const invested = finalInvestmentObject.investedAmount ?? 0;
    const totalReturns = finalInvestmentObject.totalInterestReturns ?? 0;
    const taxRate = Number.isNaN(taxes) ? 0 : taxes / 100;
    const taxAmount = totalReturns * taxRate;
    const netReturns = Math.max(totalReturns - taxAmount, 0);

    finalMoneyChart = new Chart(finalMoneyChartCanvas, {
      type: "doughnut",
      data: {
        labels: ["Total Investido", "Retorno Líquido", "Imposto"],
        datasets: [
          {
            data: [invested, netReturns, taxAmount],
            backgroundColor: [
              "rgb(255, 99, 132)",
              "rgb(54, 162, 235)",
              "rgb(255, 205, 86)",
            ],
            hoverOffset: 4,
          },
        ],
      },
    });

    progressionChart = new Chart(progressionChartCanvas, {
      type: "bar",
      data: {
        labels: returnsArray.map((item) => item.month),
        datasets: [
          {
            label: "Total Investido",
            data: returnsArray.map((item) =>
              formatNumberToGraph(item.investedAmount),
            ),
            backgroundColor: "rgb(255, 99, 132)",
          },
          {
            label: "Retorno do Investimento",
            data: returnsArray.map((item) =>
              formatNumberToGraph(item.totalInterestReturns),
            ),
            backgroundColor: "rgb(54, 162, 235)",
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          x: { stacked: true },
          y: { stacked: true },
        },
      },
    });
  } catch (error) {
    console.error("Erro ao gerar projeção:", error);
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const inputs = [
    "initial-investment",
    "additional-investments",
    "dead-line",
    "profitability",
    "taxes",
  ].map((id) => document.getElementById(id));

  const allValid = inputs.every((input) => validateInput({ target: input }));
  if (!allValid) return;

  renderProgression();
}

const mainEl = document.querySelector("main");
const carouselEl = document.getElementById("carousel");
const nextBtn = document.getElementById("slide-arrow-next");
const previousBtn = document.getElementById("slide-arrow-previous");
const btnClear = document.getElementById("clear-fields");

form.addEventListener("submit", handleSubmit);
btnClear?.addEventListener("click", (event) => {
  event.preventDefault();
  clearFields();
});

nextBtn.addEventListener("click", () => {
  carouselEl.scrollBy({
    left: mainEl.clientWidth,
    behavior: "smooth",
  });
});

previousBtn.addEventListener("click", () => {
  carouselEl.scrollBy({
    left: -mainEl.clientWidth,
    behavior: "smooth",
  });
});
