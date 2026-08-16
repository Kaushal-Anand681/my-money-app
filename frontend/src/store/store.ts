import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from './micro-store';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES, DataStore, Category, Account, Transaction, Loan, LoanPayment, PartPayment, Investment, InvestmentTxn, InsurancePolicy, InsurancePremium, Goal, NetWorthSnapshot, Profile, Settings } from './types';

const STORAGE_KEY = '@mymoney:v1';

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function defaultCategories(): Category[] {
  const cats: Category[] = [];
  DEFAULT_EXPENSE_CATEGORIES.forEach(n => cats.push({ id: uid(), name: n, kind: 'expense' }));
  DEFAULT_INCOME_CATEGORIES.forEach(n => cats.push({ id: uid(), name: n, kind: 'income' }));
  return cats;
}

function initialState(): DataStore {
  return {
    version: 1,
    profile: {},
    settings: { theme: 'system', pinEnabled: false, biometricEnabled: false },
    accounts: [{ id: uid(), name: 'Cash', type: 'cash', openingBalance: 0, currentBalance: 0, createdAt: new Date().toISOString() }],
    categories: defaultCategories(),
    transactions: [],
    loans: [],
    loanPayments: [],
    partPayments: [],
    investments: [],
    investmentTxns: [],
    policies: [],
    premiums: [],
    goals: [],
    snapshots: [],
  };
}

interface StoreShape extends DataStore {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
  reset: () => Promise<void>;
  loadSample: () => Promise<void>;
  importAll: (data: DataStore) => Promise<void>;
  update: (updater: (s: DataStore) => void) => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export const useStore = create<StoreShape>((set, get) => ({
  ...initialState(),
  hydrated: false,
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({ ...parsed, hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },
  persist: async () => {
    const s = get();
    const { hydrated, hydrate, persist, reset, loadSample, importAll, update, ...data } = s as any;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  reset: async () => {
    const fresh = initialState();
    set({ ...fresh });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  },
  importAll: async (data) => {
    set({ ...data, hydrated: true });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  update: (updater) => {
    const s = get();
    const { hydrated, hydrate, persist, reset, loadSample, importAll, update, ...data } = s as any;
    const draft: DataStore = JSON.parse(JSON.stringify(data));
    updater(draft);
    set({ ...draft });
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); }, 200);
  },
  loadSample: async () => {
    const s = initialState();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const catExpFood = s.categories.find(c => c.name === 'Food' && c.kind === 'expense')!;
    const catExpTransport = s.categories.find(c => c.name === 'Transport' && c.kind === 'expense')!;
    const catExpRent = s.categories.find(c => c.name === 'Rent' && c.kind === 'expense')!;
    const catIncSalary = s.categories.find(c => c.name === 'Salary' && c.kind === 'income')!;
    const acc = s.accounts[0];

    // Sample savings account
    const savings: Account = { id: uid(), name: 'HDFC Savings', type: 'savings', provider: 'HDFC', openingBalance: 250000, currentBalance: 250000, createdAt: new Date().toISOString() };
    s.accounts.push(savings);

    // Income
    s.transactions.push({ id: uid(), type: 'income', amount: 100000, date: monthStart, categoryId: catIncSalary.id, category: 'Salary', accountId: savings.id, notes: 'Monthly salary', createdAt: new Date().toISOString() });
    // Expenses
    s.transactions.push({ id: uid(), type: 'expense', amount: 25000, date: new Date(now.getFullYear(), now.getMonth(), 5).toISOString(), categoryId: catExpRent.id, category: 'Rent', accountId: savings.id, paymentMethod: 'Bank Transfer', createdAt: new Date().toISOString() });
    s.transactions.push({ id: uid(), type: 'expense', amount: 3500, date: new Date(now.getFullYear(), now.getMonth(), 8).toISOString(), categoryId: catExpFood.id, category: 'Food', accountId: savings.id, paymentMethod: 'UPI', createdAt: new Date().toISOString() });
    s.transactions.push({ id: uid(), type: 'expense', amount: 1800, date: new Date(now.getFullYear(), now.getMonth(), 10).toISOString(), categoryId: catExpTransport.id, category: 'Transport', accountId: savings.id, paymentMethod: 'UPI', createdAt: new Date().toISOString() });

    // Sample Loan (Axis Personal Loan)
    const loanId = uid();
    const loan: Loan = {
      id: loanId,
      name: 'Axis Personal Loan',
      lender: 'Axis Bank',
      loanType: 'Personal Loan',
      sanctionedAmount: 837000,
      disbursedAmount: 837000,
      startDate: new Date(2026, 1, 1).toISOString(),
      interestRate: 9.99,
      interestType: 'fixed',
      tenureMonths: 48,
      emi: 21201,
      firstEmiDate: new Date(2026, 2, 5).toISOString(),
      outstandingPrincipal: 837000,
      emisPaid: 0,
      principalPaid: 0,
      interestPaid: 0,
      partPaymentsTotal: 0,
      interestSaved: 0,
      createdAt: new Date().toISOString(),
    };
    s.loans.push(loan);

    // Sample SIP
    const sipId = uid();
    s.investments.push({ id: sipId, name: 'Parag Parikh Flexi Cap Fund', category: 'sip', provider: 'PPFAS', units: 45.2, avgPrice: 65.6, totalInvested: 25000, currentPrice: 72.4, currentValue: 32724, sipAmount: 5000, sipFrequency: 'monthly', sipDay: 5, sipStartDate: new Date(2025, 6, 5).toISOString(), createdAt: new Date().toISOString() });

    // Sample ETF
    s.investments.push({ id: uid(), name: 'NIFTYBEES', category: 'etf', ticker: 'NIFTYBEES', provider: 'Zerodha', units: 50, avgPrice: 240, totalInvested: 12000, currentPrice: 265, currentValue: 13250, createdAt: new Date().toISOString() });

    // Sample FD
    s.investments.push({ id: uid(), name: 'HDFC FD 1Yr', category: 'fd', provider: 'HDFC Bank', units: 1, avgPrice: 100000, totalInvested: 100000, currentPrice: 107100, currentValue: 107100, interestRate: 7.1, startDate: new Date(2025, 0, 15).toISOString(), maturityDate: new Date(2026, 0, 15).toISOString(), maturityAmount: 107100, createdAt: new Date().toISOString() });

    // Sample Term Insurance
    s.policies.push({ id: uid(), name: 'HDFC Life Term Plan', type: 'term', company: 'HDFC Life', policyNumber: 'HDFC-T-001', insuredName: 'Self', startDate: new Date(2024, 3, 15).toISOString(), endDate: new Date(2054, 3, 15).toISOString(), renewalDate: new Date(new Date().getFullYear() + 1, 3, 15).toISOString(), premium: 12000, premiumFrequency: 'yearly', sumAssured: 10000000, status: 'active', policyTerm: 30, premiumPaymentTerm: 30, createdAt: new Date().toISOString() });
    // Sample Health Insurance
    s.policies.push({ id: uid(), name: 'Star Family Floater', type: 'health', company: 'Star Health', members: ['Self', 'Spouse'], startDate: new Date(2025, 5, 1).toISOString(), renewalDate: new Date(new Date().getFullYear(), 5, 1).toISOString(), premium: 25000, premiumFrequency: 'yearly', sumAssured: 1000000, status: 'active', createdAt: new Date().toISOString() });
    // Sample ULIP
    s.policies.push({ id: uid(), name: 'ICICI Pru Wealth ULIP', type: 'ulip', company: 'ICICI Prudential', startDate: new Date(2023, 0, 10).toISOString(), endDate: new Date(2038, 0, 10).toISOString(), premium: 50000, premiumFrequency: 'yearly', sumAssured: 2500000, status: 'active', ulipFundName: 'Multi Cap Growth', ulipFundType: 'Equity', ulipUnits: 1250.4, ulipCurrentNAV: 45.2, ulipCurrentValue: 1250.4 * 45.2, ulipTotalAllocated: 42000, createdAt: new Date().toISOString() });

    // Sample Goal
    s.goals.push({ id: uid(), name: 'Emergency Fund', category: 'Emergency Fund', targetAmount: 300000, targetDate: new Date(new Date().getFullYear() + 1, 11, 31).toISOString(), currentAmount: 180000, monthlyContribution: 10000, createdAt: new Date().toISOString() });
    s.goals.push({ id: uid(), name: 'Dream Home', category: 'House', targetAmount: 5000000, targetDate: new Date(new Date().getFullYear() + 5, 11, 31).toISOString(), currentAmount: 750000, monthlyContribution: 25000, createdAt: new Date().toISOString() });

    set({ ...s });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  },
}));

export { uid };
