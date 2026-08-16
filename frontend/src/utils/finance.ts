// Financial calculations for loans, investments
export interface EMIResult {
  emi: number;
  totalInterest: number;
  totalPayable: number;
}

export function calcEMI(principal: number, annualRatePct: number, months: number): EMIResult {
  if (principal <= 0 || months <= 0) return { emi: 0, totalInterest: 0, totalPayable: 0 };
  const r = annualRatePct / 12 / 100;
  if (r === 0) {
    const emi = principal / months;
    return { emi, totalInterest: 0, totalPayable: principal };
  }
  const emi = (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayable = emi * months;
  return { emi, totalInterest: totalPayable - principal, totalPayable };
}

export interface AmortRow {
  n: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
  dueDate: string;
}

export function amortizationSchedule(principal: number, annualRatePct: number, months: number, firstDueISO: string): AmortRow[] {
  const { emi } = calcEMI(principal, annualRatePct, months);
  const r = annualRatePct / 12 / 100;
  const rows: AmortRow[] = [];
  let bal = principal;
  const first = new Date(firstDueISO);
  for (let i = 1; i <= months; i++) {
    const interest = bal * r;
    let princ = emi - interest;
    if (i === months) princ = bal;
    bal = Math.max(0, bal - princ);
    const due = new Date(first);
    due.setMonth(due.getMonth() + (i - 1));
    rows.push({ n: i, emi, principal: princ, interest, balance: bal, dueDate: due.toISOString() });
  }
  return rows;
}

// Months required to repay given outstanding, rate, EMI
export function monthsToRepay(outstanding: number, annualRatePct: number, emi: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return Math.ceil(outstanding / emi);
  if (emi <= outstanding * r) return Infinity;
  const n = Math.log(emi / (emi - outstanding * r)) / Math.log(1 + r);
  return Math.ceil(n);
}

export interface PartPaymentImpact {
  outstandingBefore: number;
  partPayment: number;
  outstandingAfter: number;
  // reduce tenure
  originalMonthsLeft: number;
  newMonthsLeft: number;
  tenureSavedMonths: number;
  interestSavedTenure: number;
  // reduce emi
  newEMI: number;
  emiReduction: number;
  interestSavedEMI: number;
}

export function calcPartPaymentImpact(
  outstanding: number,
  annualRatePct: number,
  currentEMI: number,
  monthsLeft: number,
  partPayment: number,
): PartPaymentImpact {
  const outstandingAfter = Math.max(0, outstanding - partPayment);
  // Reduce tenure path
  const originalRemainingPayable = currentEMI * monthsLeft;
  const originalInterestLeft = originalRemainingPayable - outstanding;
  const newMonthsLeft = outstandingAfter === 0 ? 0 : monthsToRepay(outstandingAfter, annualRatePct, currentEMI);
  const newRemainingPayable = currentEMI * newMonthsLeft;
  const newInterestTenure = Math.max(0, newRemainingPayable - outstandingAfter);
  const interestSavedTenure = Math.max(0, originalInterestLeft - newInterestTenure);
  // Reduce EMI path
  const newEMI = outstandingAfter === 0 ? 0 : calcEMI(outstandingAfter, annualRatePct, monthsLeft).emi;
  const newInterestEMI = Math.max(0, newEMI * monthsLeft - outstandingAfter);
  const interestSavedEMI = Math.max(0, originalInterestLeft - newInterestEMI);
  return {
    outstandingBefore: outstanding,
    partPayment,
    outstandingAfter,
    originalMonthsLeft: monthsLeft,
    newMonthsLeft,
    tenureSavedMonths: Math.max(0, monthsLeft - newMonthsLeft),
    interestSavedTenure,
    newEMI,
    emiReduction: Math.max(0, currentEMI - newEMI),
    interestSavedEMI,
  };
}

// Simple interest FD maturity
export function fdMaturity(principal: number, annualRatePct: number, startISO: string, endISO: string, compoundedQuarterly = true): number {
  const start = new Date(startISO).getTime();
  const end = new Date(endISO).getTime();
  const years = (end - start) / (365.25 * 86400000);
  if (compoundedQuarterly) {
    const r = annualRatePct / 100 / 4;
    return principal * Math.pow(1 + r, 4 * years);
  }
  return principal * (1 + (annualRatePct / 100) * years);
}
