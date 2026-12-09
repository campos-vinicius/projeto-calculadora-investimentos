function convertToMonthlyReturnRate(annualReturnRate) {
  return annualReturnRate ** (1 / 12);
}

function generateReturnsArray(
  startingAmount = 0,
  timeHorizon = 0,
  timePeriod = "monthly",
  monthlyContribution = 0,
  returnRate = 0,
  returnTimeFrame = "monthly",
) {
  try {
    if (!startingAmount || !timeHorizon) {
      throw new Error("Todos os parâmetros são obrigatórios");
    }

    const finalReturnRate =
      returnTimeFrame === "monthly"
        ? 1 + returnRate / 100
        : convertToMonthlyReturnRate(1 + returnRate / 100);

    const finalTimeHorizon =
      timePeriod === "monthly" ? timeHorizon : timeHorizon * 12;

    const referenceInvestmentObject = {
      investedAmount: startingAmount,
      interestedReturn: 0,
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
      const totalAmount =
        returnsArray[timeReference - 1].totalAmount * finalReturnRate +
        monthlyContribution;
      const interestedReturn =
        returnsArray[timeReference - 1].totalAmount * finalReturnRate;

      const investedAmount =
        startingAmount + monthlyContribution * timeReference;

      const totalInterestReturns = interestedReturn - investedAmount;
      const currentMonth = {
        investedAmount,
        interestedReturn,
        totalInterestReturns,
        month: timeReference,
        totalAmount,
      };

      returnsArray.push(currentMonth);
    }

    return returnsArray;
  } catch (error) {
    console.error("Erro: " + error);
  } finally {
    console.log("generateReturnsArray executed successfully");
  }
}
