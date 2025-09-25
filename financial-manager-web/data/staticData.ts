export type Account = {
  id: string;
  name: string;
  type: "cash" | "savings" | "investment" | "credit";
  balance: number;
  currency: string;
};

export type Transaction = {
  id: string;
  accountId: string;
  accountName: string;
  category: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  date: string;
};

export type Category = {
  id: string;
  name: string;
  type: "income" | "expense";
};

export type Loan = {
  id: string;
  name: string;
  direction: "given" | "received";
  counterparty: string;
  accountName: string;
  amount: number;
  currency: string;
  startDate: string;
};

export type MonthlyReport = {
  id: string;
  month: string;
  income: number;
  expenses: number;
  savings: number;
};

export const accounts: Account[] = [
  { id: "acc-1", name: "Primary Checking", type: "cash", balance: 2540.32, currency: "USD" },
  { id: "acc-2", name: "High-Yield Savings", type: "savings", balance: 10850.75, currency: "USD" },
  { id: "acc-3", name: "Retirement 401k", type: "investment", balance: 45230.5, currency: "USD" }
];

export const recentTransactions: Transaction[] = [
  {
    id: "txn-1",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Groceries",
    description: "Whole Foods",
    amount: -92.18,
    type: "expense",
    date: "2024-09-19"
  },
  {
    id: "txn-2",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Salary",
    description: "September Paycheck",
    amount: 4200,
    type: "income",
    date: "2024-09-15"
  },
  {
    id: "txn-3",
    accountId: "acc-2",
    accountName: "High-Yield Savings",
    category: "Utilities",
    description: "Electric Bill",
    amount: -120.5,
    type: "expense",
    date: "2024-09-12"
  },
  {
    id: "txn-4",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Dining",
    description: "Date Night",
    amount: -68.4,
    type: "expense",
    date: "2024-09-08"
  }
];

export const categories: Category[] = [
  { id: "cat-1", name: "Salary", type: "income" },
  { id: "cat-2", name: "Groceries", type: "expense" },
  { id: "cat-3", name: "Utilities", type: "expense" },
  { id: "cat-4", name: "Dining", type: "expense" },
  { id: "cat-5", name: "Investments", type: "income" }
];

export const activeLoans: Loan[] = [
  {
    id: "loan-1",
    name: "Car Loan",
    direction: "received",
    counterparty: "Sunrise Bank",
    accountName: "Primary Checking",
    amount: 12500,
    currency: "USD",
    startDate: "2023-05-01"
  },
  {
    id: "loan-2",
    name: "Family Support",
    direction: "given",
    counterparty: "John Doe",
    accountName: "Primary Checking",
    amount: 1500,
    currency: "USD",
    startDate: "2024-02-10"
  }
];

export const monthlyReports: MonthlyReport[] = [
  { id: "report-2024-09", month: "September 2024", income: 5400, expenses: 3680, savings: 1720 }
];

export const netWorthSummary = {
  totalAssets: 58521.57,
  totalLiabilities: 12500,
  netWorth: 46021.57,
  currency: "USD"
};
