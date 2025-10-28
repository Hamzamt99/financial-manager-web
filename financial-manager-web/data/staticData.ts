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
  transactionDate: string;
  currency: string;
};


export type TransactionPage = {
  content: TransactionContent[];
};

export type TransactionContent = {
  id: string;
  accountId: string;
  accountName: string;
  category: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  transactionDate: string;
};

export type Category = {
  id: string;
  name: string;
  type: "income" | "expense";
};

export type CategoryPage = {
  content: CategoryContent[];
};

export type CategoryContent = {
  id: string;
  name: string;
  type: "income" | "expense";
};

export type Loan = {
  id: string;
  name: string;
  direction: "given" | "received";
  personName: string;
  accountName: string;
  amount: number;
  currency: string;
  startDate: string;
};

export type LoanPage = {
  content: LoanDto[];
};

export type LoanDto = {
  id: number | string;
  personName: string;
  phoneNumber?: string | null;
  email?: string | null;
  loanType: string;                   
  principalAmount: number;              
  interestRate?: number | null;
  totalAmount?: number | null;
  paidAmount?: number | null;
  remainingAmount?: number | null;
  loanDate: string;                   
  dueDate?: string | null;
  lastPaymentDate?: string | null;
  status?: string | null;               
  description?: string | null;
  notes?: string | null;
  accountId: number;
  accountName?: string | null;
  isUrgent?: boolean | null;
  reminderEnabled?: boolean | null;
  nextReminderDate?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};


export type MonthlyReport = {
  id: string;
  month: string;
  income: number;
  expenses: number;
  savings: number;
};

export type MonthlyReportPage = {
  reports: MonthlyReport[];
  totals: {
    income: number;
    expenses: number;
    savings: number;
    currency: string;
  };
};

export type MonthlyReportData = {
  id: string;
  month: string;
  income: number;
  expenses: number;
  savings: number;
};

export const accounts: Account[] = [];

export const recentTransactions: Transaction[] = [];

export const recentTransactionsPage: TransactionPage = {
  content: [],
};

export const categories: Category[] = [];

export const categoriesPage: CategoryPage = {
  content: [],
};

export const activeLoans: Loan[] = [];

export const monthlyReports: MonthlyReport[] = [];

export const netWorthSummary = {
  totalAssets: 0,
  totalLiabilities: 0,
  netWorth: 0,
  currency: "USD",
};

export const activeLoansPage: LoanPage = {
  content: [],
};

export const monthlyReportsPage: MonthlyReportPage = {
  reports: [],
  totals: { income: 0, expenses: 0, savings: 0, currency: "USD" },
};
