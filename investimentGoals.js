function convertToMonthlyReturnRate(annualReturnRate) {
  return annualReturnRate ** (1 / 12);
}

export function generateReturnsArray(
  startingAmount = 0,
  timeHorizon = 0,
  timePeriod = "monthly",
  monthlyContribution = 0,
  returnRate = 0,
  returnTimeFrame = "monthly",
) {
  if (!Number.isFinite(startingAmount) || startingAmount < 0) {
    throw new Error("Valor inicial inválido");
  }

  if (!Number.isFinite(timeHorizon) || timeHorizon <= 0) {
    throw new Error("Prazo inválido");
  }

  if (!Number.isFinite(monthlyContribution) || monthlyContribution < 0) {
    throw new Error("Aporte mensal inválido");
  }

  if (!Number.isFinite(returnRate) || returnRate <= -100) {
    throw new Error("Rentabilidade inválida");
  }

  const finalReturnRate =
    returnTimeFrame === "monthly"
      ? 1 + returnRate / 100
      : convertToMonthlyReturnRate(1 + returnRate / 100);

  const finalTimeHorizon =
    timePeriod === "monthly" ? timeHorizon : timeHorizon * 12;

  const referenceInvestmentObject = {
    investedAmount: startingAmount,
    monthlyInterest: 0,
    totalInterestReturns: 0,
    month: 0,
    totalAmount: startingAmount,
  };

  const returnsArray = [referenceInvestmentObject];

  for (
    let timeReference = 1;
    timeReference <= finalTimeHorizon;
    timeReference++
  ) {
    const previousAmount = returnsArray[timeReference - 1].totalAmount;

    const monthlyInterest = previousAmount * (finalReturnRate - 1);

    const totalAmount = previousAmount + monthlyInterest + monthlyContribution;

    const investedAmount = startingAmount + monthlyContribution * timeReference;

    const totalInterestReturns = totalAmount - investedAmount;

    returnsArray.push({
      investedAmount,
      monthlyInterest,
      totalInterestReturns,
      month: timeReference,
      totalAmount,
    });
  }

  return returnsArray;
}
