# MY MONEY — Personal Finance App (PRD)

## Original Problem Statement
Build a complete, production-quality Android personal finance app "MY MONEY" for an individual user in India. Manage income, expenses, loans + EMIs + part-payments, investments (MF/SIP/ETF/Stocks/FD/PPF/EPF/NPS/Gold), insurance (Term/Health/Life/ULIP/General), goals, net worth, monthly cash flow, reports, backup/export/restore. INR (₹), DD/MM/YYYY, Asia/Kolkata. Local-first, offline. Color coding: Green=income, Red=expense, Blue=loans, Purple=investments, Orange=insurance.

## Architecture
- **Frontend**: React Native + Expo (SDK 54), expo-router file-based routing.
- **State/DB**: Local-first. Custom lightweight store (`src/store/micro-store.ts`) persisted to AsyncStorage (`@mymoney:v1`). All entities in a single JSON document with historical records preserved.
- **Backend**: FastAPI + MongoDB template present but unused in v1 (offline-first). Cloud backup architecture-ready.
- **Charts**: react-native-svg (custom bar/pie/donut/line charts).
- **Security**: expo-local-authentication (biometric) + 4-digit PIN.
- **Backup**: expo-file-system + expo-sharing (JSON + CSV export), expo-document-picker (JSON import).

## Navigation (4 tabs + Settings via header)
Home | Transactions | Portfolio (Investments/Loans/Insurance segmented) | Reports. Floating "+" FAB for quick add. Settings accessed from Home header gear icon.

## User Personas
- Indian salaried/self-employed individual tracking complete financial life in one private, offline app.

## Core Requirements (static)
- Distinguish Expense vs Investment vs Loan Payment vs Income; never mix in reports.
- Accurate EMI, amortization, part-payment (reduce tenure/EMI), interest saved, FD maturity, avg price, P/L, net worth, cash flow.
- ULIP dual tracking (insurance cover + investment fund value).
- Optional profile, PIN/biometric, dark/light/system theme, sample data, backup/restore.

## Implemented (2026-06)
- [x] Local store + AsyncStorage persistence, all 20+ entities, actions layer with correct financial math.
- [x] Home dashboard: Net Worth hero + MoM change, Monthly Cash Flow, pillars (Loans/Invested/Cover/Goals), reminders, recent txns.
- [x] Transactions: search, type filters, grouped by date, long-press delete.
- [x] Portfolio: Investments (allocation bars, list, detail with add txn / update NAV), Loans (list, detail: overview + amortization schedule + part-payment calculator with strategy toggle & impact preview, Pay EMI), Insurance (Term/Health/ULIP/General cards, detail, ULIP breakdown, pay premium).
- [x] Add flows: Expense, Income, Investment (all categories), Loan (with live EMI calc), Loan Payment, Policy, Premium (ULIP allocation), Goal, Account.
- [x] EMI Calculator tool with donut chart.
- [x] Reports: 6-month cash flow bars, expense pie, net worth trend line, monthly breakdown.
- [x] Goals list + detail with contribute.
- [x] Settings: theme toggle, PIN + biometric, profile, accounts, load sample data, delete all, export JSON/CSV, import JSON.
- [x] PIN lock gate on launch + set-pin flow + keypad.
- [x] Full dark/light/system theming.
- [x] Edit & Duplicate transactions: tap txn → detail screen (/transaction/[id]) with Edit (pre-filled form), Duplicate-for-today, 2-tap Delete; linked txns (EMI/SIP/premium) show "Open linked" instead of Edit/Duplicate.
- [x] SIP Calendar (/tools/sip-calendar, linked from Portfolio→Investments): month grid with status dots, installment list (Paid/Due/Upcoming), Mark Paid creates SIP txn + updates investment, month prev/next nav.
- [x] Spending Insights: month-vs-last-month category comparison (src/utils/insights.ts + src/components/insights-card.tsx) — compact nudge card on Home, full breakdown card on Reports with NEW/▲/▼ badges.

## Backlog / Remaining
- P1: Local notification reminders for renewals/EMI/SIP (needs dev build).
- P2: Live market data API integration (USER DECLINED for now — manual NAV/price stays).
- P2: Cloud backup (Google Drive), advanced filters (amount/account), category management UI, document attachments for policies/investments.

## Next Tasks
- Awaiting user verification of Edit/Duplicate, SIP Calendar, Spending Insights (tested OK in iteration_2.json).
