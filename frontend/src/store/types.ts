// Domain types
export type TxnType = 'income' | 'expense' | 'investment' | 'loan_emi' | 'loan_part_payment' | 'insurance_premium' | 'dividend' | 'interest' | 'sale' | 'refund' | 'transfer' | 'other';

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'savings' | 'current' | 'credit_card' | 'other';
  provider?: string;
  openingBalance: number;
  currentBalance: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  kind: 'income' | 'expense';
  icon?: string;
  color?: string;
  isCustom?: boolean;
}

export interface Transaction {
  id: string;
  type: TxnType;
  amount: number;
  date: string; // ISO
  categoryId?: string;
  category?: string; // fallback text
  subCategory?: string;
  accountId?: string;
  toAccountId?: string; // for transfer
  paymentMethod?: string;
  notes?: string;
  linkedId?: string; // loan id / investment id / policy id
  createdAt: string;
}

export interface Loan {
  id: string;
  name: string;
  lender: string;
  loanType: string;
  sanctionedAmount: number;
  disbursedAmount: number;
  startDate: string;
  interestRate: number;
  interestType: 'fixed' | 'floating';
  tenureMonths: number;
  emi: number;
  firstEmiDate: string;
  outstandingPrincipal: number;
  processingFee?: number;
  otherCharges?: number;
  emisPaid: number;
  principalPaid: number;
  interestPaid: number;
  partPaymentsTotal: number;
  interestSaved: number;
  notes?: string;
  // Bank rules (optional & editable)
  prepaymentCharges?: string;
  minPartPayment?: number;
  maxPartPayment?: number;
  lockInMonths?: number;
  createdAt: string;
}

export interface LoanPayment {
  id: string;
  loanId: string;
  emiNumber: number;
  date: string;
  amount: number;
  principal: number;
  interest: number;
  status: 'paid' | 'pending' | 'skipped';
  notes?: string;
}

export interface PartPayment {
  id: string;
  loanId: string;
  date: string;
  amount: number;
  charges: number;
  strategy: 'reduce_tenure' | 'reduce_emi';
  outstandingBefore: number;
  outstandingAfter: number;
  interestSaved: number;
  tenureSavedMonths: number;
  newEMI?: number;
  notes?: string;
}

export type InvestmentCategory =
  | 'mutual_fund' | 'sip' | 'etf' | 'stock' | 'fd' | 'rd' | 'bond' | 'ppf' | 'epf' | 'nps' | 'gold' | 'silver' | 'real_estate' | 'crypto' | 'other';

export interface Investment {
  id: string;
  name: string;
  category: InvestmentCategory;
  subType?: string;
  provider?: string; // AMC / broker / bank
  ticker?: string;
  folio?: string;
  // Common tracked values (aggregated from transactions)
  units: number;
  avgPrice: number; // avg NAV / avg price
  totalInvested: number;
  currentPrice: number;
  currentValue: number;
  // FD-specific
  interestRate?: number;
  startDate?: string;
  maturityDate?: string;
  maturityAmount?: number;
  // SIP-specific
  sipAmount?: number;
  sipFrequency?: 'monthly' | 'quarterly' | 'yearly';
  sipDay?: number;
  sipStartDate?: string;
  sipEndDate?: string;
  // Gold specific
  quantity?: number;
  unit?: string;
  notes?: string;
  lastPriceUpdate?: string;
  createdAt: string;
}

export interface InvestmentTxn {
  id: string;
  investmentId: string;
  type: 'buy' | 'sell' | 'sip' | 'dividend' | 'interest' | 'bonus' | 'split' | 'redemption' | 'switch' | 'other';
  date: string;
  units: number;
  price: number;
  amount: number;
  charges?: number;
  notes?: string;
}

export type InsuranceType = 'term' | 'health' | 'life' | 'ulip' | 'personal_accident' | 'car' | 'two_wheeler' | 'home' | 'travel' | 'other';

export interface InsurancePolicy {
  id: string;
  name: string;
  type: InsuranceType;
  company: string;
  policyNumber?: string;
  insuredName?: string;
  members?: string[]; // for health
  startDate: string;
  endDate?: string;
  renewalDate?: string;
  premium: number;
  premiumFrequency: 'monthly' | 'quarterly' | 'half_yearly' | 'yearly' | 'single';
  nextPremiumDate?: string;
  sumAssured: number;
  topUp?: number;
  deductible?: number;
  roomRentLimit?: string;
  policyTerm?: number;
  premiumPaymentTerm?: number;
  status: 'active' | 'lapsed' | 'expired' | 'matured';
  nominee?: string;
  notes?: string;
  // ULIP-specific
  ulipFundName?: string;
  ulipFundType?: string;
  ulipUnits?: number;
  ulipCurrentNAV?: number;
  ulipCurrentValue?: number;
  ulipTotalAllocated?: number;
  createdAt: string;
}

export interface InsurancePremium {
  id: string;
  policyId: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending';
  // For ULIP breakdown
  investmentAllocation?: number;
  charges?: number;
  notes?: string;
}

export interface Goal {
  id: string;
  name: string;
  category: string;
  targetAmount: number;
  targetDate: string;
  currentAmount: number;
  monthlyContribution?: number;
  linkedInvestmentId?: string;
  notes?: string;
  createdAt: string;
}

export interface NetWorthSnapshot { date: string; netWorth: number; assets: number; liabilities: number; }

export interface Profile {
  name?: string;
  dob?: string;
  gender?: string;
  city?: string;
  monthlyIncome?: number;
  householdIncome?: number;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  pinEnabled: boolean;
  pin?: string; // hashed
  biometricEnabled: boolean;
}

export interface DataStore {
  version: number;
  profile: Profile;
  settings: Settings;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  loans: Loan[];
  loanPayments: LoanPayment[];
  partPayments: PartPayment[];
  investments: Investment[];
  investmentTxns: InvestmentTxn[];
  policies: InsurancePolicy[];
  premiums: InsurancePremium[];
  goals: Goal[];
  snapshots: NetWorthSnapshot[];
}

export const DEFAULT_EXPENSE_CATEGORIES = [
  'Food', 'Groceries', 'Transport', 'Fuel', 'Rent', 'Electricity', 'Water', 'Gas',
  'Mobile', 'Internet', 'Shopping', 'Medical', 'Education', 'Entertainment', 'Travel',
  'Insurance', 'Household', 'Personal', 'Subscriptions', 'Gifts', 'Taxes', 'Other',
];
export const DEFAULT_INCOME_CATEGORIES = [
  'Salary', 'Business', 'Bonus', 'Commission', 'Rental Income', 'Interest', 'Dividend', 'Capital Gains', 'Refund', 'Other',
];
export const PAYMENT_METHODS = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other'];
export const LOAN_TYPES = ['Personal Loan', 'Home Loan', 'Car Loan', 'Education Loan', 'Gold Loan', 'Business Loan', 'Other'];
