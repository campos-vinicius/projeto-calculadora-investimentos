import { generateReturnsArray } from "./investimentGoals.js";
import { Chart, elements } from "chart.js/auto";

const form = document.getElementById("investment-form");
const progressionChart = document.getElementById("progression");
const finalMoneyChart = document.getElementById("final-money-distribution");

let progressionReferenceChart = {};
let doughnutReferenceChart = {};

function isObjectEmpty(obj) {
  return Object.keys(obj).length === 0;
}

function resetCharts() {
  if (
    !isObjectEmpty(progressionReferenceChart) &&
    !isObjectEmpty(doughnutReferenceChart)
  ) {
    doughnutReferenceChart.destroy();
    progressionReferenceChart.destroy();
  }
}

function clearFields() {
  form["initial-investment"].value = "";
  form["additional-investments"].value = "";
  form["profitability"].value = "";
  form["taxes"].value = "";
  form["dead-line"].value = "";

  const fieldError = document.querySelectorAll(".error");

  fieldError.forEach((field) => {
    const grandpa = field.parentElement;
    if (field.classList.contains("error")) {
      grandpa.lastElementChild.remove();
      field.classList.remove("error");
    }
  });

  resetCharts();
}

function formatCurrency(value) {
  return Number(value.toFixed(2));
}

function validateInput(event) {
  if (event.target.value === "") {
    return;
  }

  const { parentElement } = event.target;
  const grandparentElement = event.target.parentElement.parentElement;
  const inputValue = Number(event.target.value.replace(",", "."));

  if (
    (!parentElement.classList.contains("error") && isNaN(inputValue)) ||
    Number(inputValue) <= 0
  ) {
    const p = document.createElement("p");
    p.classList.add("error-message");
    p.textContent = "insira um valor numérico maior que zero";

    parentElement.classList.add("error");
    grandparentElement.appendChild(p);
    return false;
  } else if (
    parentElement.classList.contains("error") &&
    !isNaN(inputValue) &&
    Number(inputValue) > 0
  ) {
    parentElement.classList.remove("error");
    grandparentElement.lastChild.remove();
  }
}

for (const formElement of form.elements) {
  if (formElement.tagName === "INPUT" && formElement.type === "number") {
    formElement.addEventListener("blur", validateInput);
  }
}

function renderProgression() {
  const initialValue = Number(
    document.getElementById("initial-investment").value.replace(",", "."),
  );

  const additionalInvestment = Number(
    document.getElementById("additional-investments").value.replace(",", "."),
  );

  const returnTimeFrame = Number(
    document.getElementById("dead-line").value.replace(",", ""),
  );

  const periodDeadLine = document.getElementById("period-dead-line").value;

  const profitability = Number(
    document.getElementById("profitability").value.replace(",", "."),
  );

  const timePeriod = document.getElementById("period-profitability").value;

  const taxes = Number(
    document.getElementById("taxes").value.replace(",", "."),
  );

  try {
    const returnsArray = generateReturnsArray(
      initialValue,
      returnTimeFrame,
      periodDeadLine,
      additionalInvestment,
      profitability,
      timePeriod,
    );

    const finalInvestimentObject = returnsArray[returnsArray.length - 1];

    resetCharts();

    progressionReferenceChart = new Chart(finalMoneyChart, {
      type: "doughnut",
      data: {
        labels: ["Total Investido", "Retorno", "Imposto"],

        datasets: [
          {
            data: [
              formatCurrency(finalInvestimentObject.investedAmount),
              formatCurrency(
                finalInvestimentObject.totalAmount * (1 - taxes / 100),
              ),
              formatCurrency(
                finalInvestimentObject.totalInterestReturns * (taxes / 100),
              ),
            ],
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

    doughnutReferenceChart = new Chart(progressionChart, {
      type: "bar",
      data: {
        labels: returnsArray.map((investmentObject) => investmentObject.month),
        datasets: [
          {
            label: "Total Investido",
            data: returnsArray.map((investmentObject) =>
              formatCurrency(investmentObject.investedAmount),
            ),
            backgroundColor: "rgb(255, 99, 132)",
          },
          {
            label: "Retorno do Investimento",
            data: returnsArray.map((returnObject) =>
              formatCurrency(returnObject.totalInterestReturns),
            ),
            backgroundColor: "rgb(54, 162, 235)",
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          x: {
            stacked: true,
          },
          y: {
            stacked: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("Erro ao gerar projeção:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const btn_calculate = document.getElementById("calculate-results");
  const btn_clear = document.getElementById("clear-fields");

  /* btn_calculate.addEventListener("click", (event) => {
    event.preventDefault();
    renderProgression();
  }); */

  btn_clear.addEventListener("click", (event) => {
    event.preventDefault();
    clearFields();
  });
});
