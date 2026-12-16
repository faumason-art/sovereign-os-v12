export type OfferInput = {
  buyer: string;
  priceNzd: number;
  depositPct: number;
  conditionDays: number;
  settlementDays: number;
  unconditional: boolean;
};

export function runInstitutionalUnderwrite(params: {
  priceNzd: number;
  weeklyRentNzd: number;
  outgoingsNzd: number;
  lvrPct: number;
  interestRatePct: number;
  holdYears: number;
  annualGrowthPct: number;
}) {
  const { priceNzd, weeklyRentNzd, outgoingsNzd, lvrPct, interestRatePct, holdYears, annualGrowthPct } = params;
  const grossAnnual = Math.max(0, weeklyRentNzd * 52);
  const noi = Math.max(0, grossAnnual - outgoingsNzd);
  const netYieldPct = priceNzd > 0 ? (noi / priceNzd) * 100 : 0;
  const loanNzd = (priceNzd * lvrPct) / 100;
  const equityInNzd = Math.max(0, priceNzd - loanNzd);
  const annualInterest = loanNzd * (interestRatePct / 100);
  const dscr = annualInterest > 0 ? noi / annualInterest : 0;
  const annualCashflow = noi - annualInterest;
  const futureValue = priceNzd * Math.pow(1 + annualGrowthPct / 100, holdYears);
  const projectedNetEquity = futureValue - loanNzd + annualCashflow * holdYears;
  const strikePriceAt7Pct = noi / 0.07;

  return {
    grossAnnual,
    noi,
    netYieldPct,
    loanNzd,
    equityInNzd,
    annualInterest,
    dscr,
    annualCashflow,
    futureValue,
    projectedNetEquity,
    strikePriceAt7Pct,
  };
}

export function rankCompetingOffers(offers: OfferInput[]) {
  return [...offers]
    .map((o) => {
      const speedPenalty = o.unconditional ? 0 : o.conditionDays * 1.8;
      const depositBonus = Math.min(8, o.depositPct * 0.4);
      const settlementAdj = o.settlementDays <= 30 ? 2 : -1;
      const certaintyPct = Math.max(45, Math.min(99, 92 - speedPenalty + depositBonus + settlementAdj));
      const riskAdjustedValue = o.priceNzd * (certaintyPct / 100);
      return { ...o, certaintyPct, riskAdjustedValue };
    })
    .sort((a, b) => b.riskAdjustedValue - a.riskAdjustedValue);
}

export function modelDevelopmentArbitrage(sitePriceNzd: number, landM2: number) {
  const flipCost = 85000;
  const flipExit = sitePriceNzd + 145000;
  const flipNetProfit = flipExit - sitePriceNzd - flipCost - 28000;

  const minorBuild = 225000;
  const minorExit = sitePriceNzd + 320000;
  const minorNetProfit = minorExit - sitePriceNzd - minorBuild - 35000;

  const canSubdivide = landM2 >= 650;
  const subdivTotalCost = canSubdivide ? 495000 : 0;
  const subdivExit = canSubdivide ? sitePriceNzd + 680000 : sitePriceNzd;
  const subdivNetProfit = canSubdivide ? subdivExit - sitePriceNzd - subdivTotalCost - 55000 : 0;

  return {
    flip: { label: '90-Day Cosmetic Flip', cost: flipCost, exit: flipExit, netProfit: flipNetProfit },
    minor: { label: '60sqm Minor Dwelling Dual-Income', cost: minorBuild, exit: minorExit, netProfit: minorNetProfit },
    subdivision: {
      label: canSubdivide ? 'Boundary Subdivision + New Build' : 'Subdivision (Requires >=650sqm)',
      eligible: canSubdivide,
      cost: subdivTotalCost,
      exit: subdivExit,
      netProfit: subdivNetProfit,
    },
  };
}
