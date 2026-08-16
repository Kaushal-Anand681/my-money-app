import { useStore } from './store';
import type { DataStore, Transaction, Loan, LoanPayment, PartPayment, Investment, InvestmentTxn, InsurancePolicy, InsurancePremium, Goal, Account, Category } from './types';
import { uid } from './store';
import { calcEMI, monthsToRepay } from '../utils/finance';
import { monthKey } from '../utils/format';

// -------- Selectors --------
export function computeAccountBalance(s: DataStore, accountId: string): number {
  const acc = s.accounts.find(a => a.id === accountId);
  if (!acc) return 0;
  let bal = acc.openingBalance;
  s.transactions.forEach(t => {
    if (t.type === 'transfer') {
      if (t.accountId === accountId) bal -= t.amount;
      if (t.toAccountId === accountId) bal += t.amount;
    } else if (t.accountId === accountId) {
      const outflows: string[] = ['expense', 'investment', 'loan_emi', 'loan_part_payment', 'insurance_premium'];
      if (t.type === 'income' || t.type === 'dividend' || t.type === 'interest' || t.type === 'sale' || t.type === 'refund') bal += t.amount;
      else if (outflows.includes(t.type)) bal -= t.amount;
    }
  });
  return bal;
}

export function totalAssets(s: DataStore): number {
  const cashBank = s.accounts.reduce((sum, a) => sum + computeAccountBalance(s, a.id), 0);
  const investments = s.investments.reduce((sum, i) => sum + (i.currentValue || 0), 0);
  const ulipValue = s.policies.filter(p => p.type === 'ulip').reduce((sum, p) => sum + (p.ulipCurrentValue || 0), 0);
  return cashBank + investments + ulipValue;
}
export function totalLiabilities(s: DataStore): number {
  return s.loans.reduce((sum, l) => sum + l.outstandingPrincipal, 0);
}
export function netWorth(s: DataStore): number { return totalAssets(s) - totalLiabilities(s); }

export function monthTotals(s: DataStore, key: string) {
  const inflow = { income: 0 };
  const outflow = { expense: 0, loanEmi: 0, loanPart: 0, investment: 0, insurance: 0 };
  s.transactions.forEach(t => {
    if (monthKey(t.date) !== key) return;
    if (t.type === 'income') inflow.income += t.amount;
    else if (t.type === 'expense') outflow.expense += t.amount;
    else if (t.type === 'loan_emi') outflow.loanEmi += t.amount;
    else if (t.type === 'loan_part_payment') outflow.loanPart += t.amount;
    else if (t.type === 'investment') outflow.investment += t.amount;
    else if (t.type === 'insurance_premium') outflow.insurance += t.amount;
  });
  const remaining = inflow.income - outflow.expense - outflow.loanEmi - outflow.loanPart - outflow.investment - outflow.insurance;
  return { ...inflow, ...outflow, remaining };
}

export function totalInvested(s: DataStore): number { return s.investments.reduce((a, i) => a + (i.totalInvested || 0), 0); }
export function totalCurrentValue(s: DataStore): number { return s.investments.reduce((a, i) => a + (i.currentValue || 0), 0); }
export function totalLoanOutstanding(s: DataStore): number { return s.loans.reduce((a, l) => a + l.outstandingPrincipal, 0); }
export function totalMonthlyEMI(s: DataStore): number { return s.loans.reduce((a, l) => a + l.emi, 0); }
export function totalLifeCover(s: DataStore): number { return s.policies.filter(p => p.type === 'term' || p.type === 'life' || p.type === 'ulip').reduce((a, p) => a + p.sumAssured, 0); }
export function totalHealthCover(s: DataStore): number { return s.policies.filter(p => p.type === 'health').reduce((a, p) => a + p.sumAssured + (p.topUp || 0), 0); }
export function totalAnnualPremium(s: DataStore): number {
  const fmap: Record<string, number> = { monthly: 12, quarterly: 4, half_yearly: 2, yearly: 1, single: 0 };
  return s.policies.filter(p => p.status === 'active').reduce((a, p) => a + p.premium * (fmap[p.premiumFrequency] || 0), 0);
}

// -------- Mutations --------
export const actions = {
  addTransaction(txn: Omit<Transaction, 'id' | 'createdAt'>) {
    useStore.getState().update(s => {
      s.transactions.push({ ...txn, id: uid(), createdAt: new Date().toISOString() });
    });
  },
  updateTransaction(id: string, patch: Partial<Transaction>) {
    useStore.getState().update(s => { const i = s.transactions.findIndex(t => t.id === id); if (i >= 0) s.transactions[i] = { ...s.transactions[i], ...patch }; });
  },
  deleteTransaction(id: string) { useStore.getState().update(s => { s.transactions = s.transactions.filter(t => t.id !== id); }); },
  addAccount(a: Omit<Account, 'id' | 'createdAt' | 'currentBalance'>) {
    useStore.getState().update(s => { s.accounts.push({ ...a, id: uid(), currentBalance: a.openingBalance, createdAt: new Date().toISOString() }); });
  },
  addCategory(c: Omit<Category, 'id'>) { useStore.getState().update(s => { s.categories.push({ ...c, id: uid(), isCustom: true }); }); },
  addLoan(l: Omit<Loan, 'id' | 'createdAt' | 'outstandingPrincipal' | 'emisPaid' | 'principalPaid' | 'interestPaid' | 'partPaymentsTotal' | 'interestSaved'>) {
    useStore.getState().update(s => {
      s.loans.push({
        ...l, id: uid(), createdAt: new Date().toISOString(),
        outstandingPrincipal: l.disbursedAmount, emisPaid: 0, principalPaid: 0, interestPaid: 0, partPaymentsTotal: 0, interestSaved: 0,
      });
    });
  },
  updateLoan(id: string, patch: Partial<Loan>) { useStore.getState().update(s => { const i = s.loans.findIndex(l => l.id === id); if (i >= 0) s.loans[i] = { ...s.loans[i], ...patch }; }); },
  deleteLoan(id: string) { useStore.getState().update(s => { s.loans = s.loans.filter(l => l.id !== id); s.loanPayments = s.loanPayments.filter(p => p.loanId !== id); s.partPayments = s.partPayments.filter(p => p.loanId !== id); }); },
  payEMI(loanId: string, opts: { date?: string; accountId?: string; notes?: string } = {}) {
    useStore.getState().update(s => {
      const loan = s.loans.find(l => l.id === loanId); if (!loan) return;
      const r = loan.interestRate / 12 / 100;
      const interest = loan.outstandingPrincipal * r;
      const principal = Math.min(loan.emi - interest, loan.outstandingPrincipal);
      const emiNum = loan.emisPaid + 1;
      const date = opts.date || new Date().toISOString();
      s.loanPayments.push({ id: uid(), loanId, emiNumber: emiNum, date, amount: loan.emi, principal, interest, status: 'paid' });
      loan.outstandingPrincipal = Math.max(0, loan.outstandingPrincipal - principal);
      loan.principalPaid += principal;
      loan.interestPaid += interest;
      loan.emisPaid = emiNum;
      s.transactions.push({ id: uid(), type: 'loan_emi', amount: loan.emi, date, accountId: opts.accountId, linkedId: loanId, category: loan.name, notes: opts.notes || `EMI #${emiNum}`, createdAt: new Date().toISOString() });
    });
  },
  addPartPayment(loanId: string, amount: number, charges: number, strategy: 'reduce_tenure' | 'reduce_emi', accountId?: string, date?: string, notes?: string) {
    useStore.getState().update(s => {
      const loan = s.loans.find(l => l.id === loanId); if (!loan) return;
      const outstandingBefore = loan.outstandingPrincipal;
      const outstandingAfter = Math.max(0, outstandingBefore - amount);
      const monthsLeft = loan.tenureMonths - loan.emisPaid;
      const origPayable = loan.emi * monthsLeft;
      const origInterestLeft = origPayable - outstandingBefore;
      let newMonthsLeft = monthsLeft, newEMI = loan.emi, interestSaved = 0, tenureSaved = 0;
      if (strategy === 'reduce_tenure') {
        newMonthsLeft = outstandingAfter === 0 ? 0 : monthsToRepay(outstandingAfter, loan.interestRate, loan.emi);
        const newPayable = loan.emi * newMonthsLeft;
        const newInterest = Math.max(0, newPayable - outstandingAfter);
        interestSaved = Math.max(0, origInterestLeft - newInterest);
        tenureSaved = monthsLeft - newMonthsLeft;
        loan.tenureMonths = loan.emisPaid + newMonthsLeft;
      } else {
        newEMI = outstandingAfter === 0 ? 0 : calcEMI(outstandingAfter, loan.interestRate, monthsLeft).emi;
        const newInterest = Math.max(0, newEMI * monthsLeft - outstandingAfter);
        interestSaved = Math.max(0, origInterestLeft - newInterest);
        loan.emi = newEMI;
      }
      loan.outstandingPrincipal = outstandingAfter;
      loan.principalPaid += amount;
      loan.partPaymentsTotal += amount;
      loan.interestSaved += interestSaved;
      const d = date || new Date().toISOString();
      s.partPayments.push({ id: uid(), loanId, date: d, amount, charges, strategy, outstandingBefore, outstandingAfter, interestSaved, tenureSavedMonths: tenureSaved, newEMI, notes });
      s.transactions.push({ id: uid(), type: 'loan_part_payment', amount: amount + charges, date: d, accountId, linkedId: loanId, category: loan.name, notes: notes || 'Part payment', createdAt: new Date().toISOString() });
    });
  },
  addInvestment(inv: Omit<Investment, 'id' | 'createdAt'>, initialTxn?: { units: number; price: number; amount: number; date: string; accountId?: string }) {
    useStore.getState().update(s => {
      const id = uid();
      s.investments.push({ ...inv, id, createdAt: new Date().toISOString() });
      if (initialTxn && initialTxn.amount > 0) {
        s.investmentTxns.push({ id: uid(), investmentId: id, type: 'buy', date: initialTxn.date, units: initialTxn.units, price: initialTxn.price, amount: initialTxn.amount });
        s.transactions.push({ id: uid(), type: 'investment', amount: initialTxn.amount, date: initialTxn.date, accountId: initialTxn.accountId, linkedId: id, category: inv.name, createdAt: new Date().toISOString() });
      }
    });
  },
  updateInvestment(id: string, patch: Partial<Investment>) { useStore.getState().update(s => { const i = s.investments.findIndex(x => x.id === id); if (i >= 0) s.investments[i] = { ...s.investments[i], ...patch }; }); },
  deleteInvestment(id: string) { useStore.getState().update(s => { s.investments = s.investments.filter(x => x.id !== id); s.investmentTxns = s.investmentTxns.filter(x => x.investmentId !== id); }); },
  addInvestmentTxn(investmentId: string, txn: Omit<InvestmentTxn, 'id' | 'investmentId'>, accountId?: string) {
    useStore.getState().update(s => {
      const inv = s.investments.find(i => i.id === investmentId); if (!inv) return;
      s.investmentTxns.push({ ...txn, id: uid(), investmentId });
      if (txn.type === 'buy' || txn.type === 'sip') {
        const newInvested = inv.totalInvested + txn.amount;
        const newUnits = inv.units + txn.units;
        inv.avgPrice = newUnits > 0 ? newInvested / newUnits : 0;
        inv.totalInvested = newInvested;
        inv.units = newUnits;
        inv.currentValue = newUnits * (inv.currentPrice || inv.avgPrice);
        s.transactions.push({ id: uid(), type: 'investment', amount: txn.amount, date: txn.date, accountId, linkedId: investmentId, category: inv.name, notes: txn.type === 'sip' ? 'SIP' : 'Buy', createdAt: new Date().toISOString() });
      } else if (txn.type === 'sell' || txn.type === 'redemption') {
        inv.units = Math.max(0, inv.units - txn.units);
        inv.currentValue = inv.units * (inv.currentPrice || inv.avgPrice);
        s.transactions.push({ id: uid(), type: 'sale', amount: txn.amount, date: txn.date, accountId, linkedId: investmentId, category: inv.name, notes: 'Sale', createdAt: new Date().toISOString() });
      } else if (txn.type === 'dividend') {
        s.transactions.push({ id: uid(), type: 'dividend', amount: txn.amount, date: txn.date, accountId, linkedId: investmentId, category: inv.name, notes: 'Dividend', createdAt: new Date().toISOString() });
      } else if (txn.type === 'interest') {
        s.transactions.push({ id: uid(), type: 'interest', amount: txn.amount, date: txn.date, accountId, linkedId: investmentId, category: inv.name, notes: 'Interest', createdAt: new Date().toISOString() });
      }
    });
  },
  addPolicy(p: Omit<InsurancePolicy, 'id' | 'createdAt'>) { useStore.getState().update(s => { s.policies.push({ ...p, id: uid(), createdAt: new Date().toISOString() }); }); },
  updatePolicy(id: string, patch: Partial<InsurancePolicy>) { useStore.getState().update(s => { const i = s.policies.findIndex(x => x.id === id); if (i >= 0) s.policies[i] = { ...s.policies[i], ...patch }; }); },
  deletePolicy(id: string) { useStore.getState().update(s => { s.policies = s.policies.filter(x => x.id !== id); s.premiums = s.premiums.filter(x => x.policyId !== id); }); },
  addPremium(policyId: string, amount: number, date: string, accountId?: string, investmentAllocation?: number, charges?: number) {
    useStore.getState().update(s => {
      const p = s.policies.find(x => x.id === policyId); if (!p) return;
      s.premiums.push({ id: uid(), policyId, amount, date, status: 'paid', investmentAllocation, charges });
      s.transactions.push({ id: uid(), type: 'insurance_premium', amount, date, accountId, linkedId: policyId, category: p.name, notes: p.type.toUpperCase(), createdAt: new Date().toISOString() });
      if (p.type === 'ulip' && investmentAllocation) {
        p.ulipTotalAllocated = (p.ulipTotalAllocated || 0) + investmentAllocation;
        if (p.ulipCurrentNAV) {
          const addedUnits = investmentAllocation / p.ulipCurrentNAV;
          p.ulipUnits = (p.ulipUnits || 0) + addedUnits;
          p.ulipCurrentValue = (p.ulipUnits || 0) * (p.ulipCurrentNAV || 0);
        }
      }
    });
  },
  addGoal(g: Omit<Goal, 'id' | 'createdAt'>) { useStore.getState().update(s => { s.goals.push({ ...g, id: uid(), createdAt: new Date().toISOString() }); }); },
  updateGoal(id: string, patch: Partial<Goal>) { useStore.getState().update(s => { const i = s.goals.findIndex(x => x.id === id); if (i >= 0) s.goals[i] = { ...s.goals[i], ...patch }; }); },
  deleteGoal(id: string) { useStore.getState().update(s => { s.goals = s.goals.filter(x => x.id !== id); }); },
  updateSettings(patch: Partial<DataStore['settings']>) { useStore.getState().update(s => { s.settings = { ...s.settings, ...patch }; }); },
  updateProfile(patch: Partial<DataStore['profile']>) { useStore.getState().update(s => { s.profile = { ...s.profile, ...patch }; }); },
  snapshotNetWorth() {
    useStore.getState().update(s => {
      const nw = totalAssets(s) - totalLiabilities(s);
      const today = new Date().toISOString().slice(0, 10);
      const existing = s.snapshots.findIndex(x => x.date.slice(0, 10) === today);
      const snap = { date: new Date().toISOString(), netWorth: nw, assets: totalAssets(s), liabilities: totalLiabilities(s) };
      if (existing >= 0) s.snapshots[existing] = snap;
      else s.snapshots.push(snap);
    });
  },
};
