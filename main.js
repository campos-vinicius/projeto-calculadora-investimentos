import { generateReturnsArray } from "./investimentGoals.js";

function renderProgression() {
  const initialValue = Number(
    document.getElementById("initial-investment").value,
  );

  const additionalInvestment = Number(
    document.getElementById("additional-investments").value,
  );

  const returnTimeFrame = Number(document.getElementById("dead-line").value);

  const periodDeadLine = document.getElementById("period-dead-line").value;

  const profitability = Number(document.getElementById("profitability").value);

  const timePeriod = document.getElementById("period-profitability").value;

  const taxes = Number(document.getElementById("taxes").value);

  try {
    const returnsArray = generateReturnsArray(
      initialValue,
      returnTimeFrame,
      periodDeadLine,
      additionalInvestment,
      profitability,
      timePeriod,
    );

    console.log(returnsArray);
  } catch (error) {
    console.error("Erro ao gerar projeção:", error.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const btnCalculate = document.getElementById("calculate-results");

  btnCalculate.addEventListener("click", (event) => {
    event.preventDefault();
    renderProgression();
  });
});
