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
    transactionDate: "2024-09-19",
    currency: "JOD"
  },
  {
    id: "txn-2",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Salary",
    description: "September Paycheck",
    amount: 4200,
    type: "income",
    transactionDate: "2024-09-15",
    currency: "JOD"
  },
  {
    id: "txn-3",
    accountId: "acc-2",
    accountName: "High-Yield Savings",
    category: "Utilities",
    description: "Electric Bill",
    amount: -120.5,
    type: "expense",
    transactionDate: "2024-09-12",
    currency: "JOD"
  },
  {
    id: "txn-4",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Dining",
    description: "Date Night",
    amount: -68.4,
    type: "expense",
    transactionDate: "2024-09-08",
    currency: "JOD"
  }
];


export const recentTransactionsPage: TransactionPage = {
  content: [
  {
    id: "txn-1",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Groceries",
    description: "Whole Foods",
    amount: -92.18,
    type: "expense",
    transactionDate: "2024-09-19"
  },
  {
    id: "txn-2",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Salary",
    description: "September Paycheck",
    amount: 4200,
    type: "income",
    transactionDate: "2024-09-15"
  },
  {
    id: "txn-3",
    accountId: "acc-2",
    accountName: "High-Yield Savings",
    category: "Utilities",
    description: "Electric Bill",
    amount: -120.5,
    type: "expense",
    transactionDate: "2024-09-12"
  },
  {
    id: "txn-4",
    accountId: "acc-1",
    accountName: "Primary Checking",
    category: "Dining",
    description: "Date Night",
    amount: -68.4,
    type: "expense",
    transactionDate: "2024-09-08"
  }
]
}


export const categories: Category[] = [
  { id: "cat-1", name: "Salary", type: "income" },
  { id: "cat-2", name: "Groceries", type: "expense" },
  { id: "cat-3", name: "Utilities", type: "expense" },
  { id: "cat-4", name: "Dining", type: "expense" },
  { id: "cat-5", name: "Investments", type: "income" }
];

export const categoriesPage: CategoryPage = {
  content: [ 
    { id: "cat-1", name: "Salary", type: "income" },
    { id: "cat-2", name: "Groceries", type: "expense" },
    { id: "cat-3", name: "Utilities", type: "expense" },
    { id: "cat-4", name: "Dining", type: "expense" },
    { id: "cat-5", name: "Investments", type: "income" }
  ]
}

export const activeLoans: Loan[] = [
  {
    id: "loan-1",
    name: "Car Loan",
    direction: "received",
    personName: "Sunrise Bank",
    accountName: "Primary Checking",
    amount: 12500,
    currency: "USD",
    startDate: "2023-05-01"
  },
  {
    id: "loan-2",
    name: "Family Support",
    direction: "given",
    personName: "John Doe",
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

export const activeLoansPage: LoanPage = {
  content: [
    {
      id: "loan-1",
      personName: "Sunrise Bank",
      phoneNumber: null,
      email: null,
      loanType: "RECEIVED",
      principalAmount: 12500,
      interestRate: null,
      totalAmount: null,
      paidAmount: null,
      remainingAmount: null,
      loanDate: "2023-05-01T00:00:00",
      dueDate: "2026-05-01T00:00:00",
      lastPaymentDate: null,
      status: "ACTIVE",
      description: "Car loan from Sunrise Bank",
      notes: null,
      accountId: 1,
      accountName: "Primary Checking",
      isUrgent: false,
      reminderEnabled: true,
      nextReminderDate: null,
      createdAt: "2023-05-01T00:00:00",
      updatedAt: "2023-05-01T00:00:00"
    },
    {
      id: "loan-2",
      personName: "John Doe",
      phoneNumber: null,
      email: null,
      loanType: "GIVEN",
      principalAmount: 1500,
      interestRate: null,
      totalAmount: null,
      paidAmount: null,
      remainingAmount: null,
      loanDate: "2024-02-10T00:00:00",
      dueDate: "2024-12-10T00:00:00",
      lastPaymentDate: null,
      status: "ACTIVE",
      description: "Short-term family support loan",
      notes: null,
      accountId: 1,
      accountName: "Primary Checking",
      isUrgent: false,
      reminderEnabled: false,
      nextReminderDate: null,
      createdAt: "2024-02-10T00:00:00",
      updatedAt: "2024-02-10T00:00:00"
    }
  ]
};


export const monthlyReportsPage: MonthlyReportPage = {
 reports: [{ id: "report-2024-09", month: "September 2024", income: 5400, expenses: 3680, savings: 1720 }],
   totals: { income: 0, expenses: 0, savings: 0, currency: "USD" }
}