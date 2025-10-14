import Link from "next/link";
import { Widget } from "@/components/ui/Widget";
import { DonutChart } from "@/components/ui/DonutChart";
import {
  accounts as fallbackAccounts,
  recentTransactions as fallbackTransactions,
  activeLoans as fallbackLoans,
  netWorthSummary as fallbackNetWorthSummary,
} from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";

type DashboardResponse = {
  netWorth: {
    current: number;
    currency: string;
    lastUpdated?: string;
    [key: string]: unknown;
  };
  accounts: typeof fallbackAccounts;
  recentTransactions: typeof fallbackTransactions;
  activeLoans: typeof fallbackLoans;
  monthlySpending?: {
    month: string;
    currency: string;
    breakdown: { label: string; amount: number }[];
  };
};

const categoryColors: Record<string, string> = {
  Groceries: "#f97316",
  Utilities: "#6366f1",
  Dining: "#ef4444",
  "Loans Given": "#f59e0b",
};

const fallbackColors = ["#0f172a", "#334155", "#1d4ed8", "#0ea5e9", "#22c55e"];

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function buildSpendingBreakdown(
  transactions: typeof fallbackTransactions,
  loans: typeof fallbackLoans
) {
  const expenseTransactions = transactions.filter(
    (transaction) => transaction.type === "expense"
  );

  const categorySpending = expenseTransactions.reduce(
    (acc, transaction) => {
      const amount = Math.abs(transaction.amount);
      acc[transaction.category] = (acc[transaction.category] ?? 0) + amount;
      return acc;
    },
    {} as Record<string, number>
  );

  const loansGivenTotal = loans
    .filter((loan) => loan.direction === "given")
    .reduce((total, loan) => total + loan.amount, 0);

  const breakdown = Object.entries(categorySpending).map(([label, amount]) => ({
    label,
    amount,
  }));

  if (loansGivenTotal > 0) {
    breakdown.push({ label: "Loans Given", amount: loansGivenTotal });
  }

  breakdown.sort((a, b) => b.amount - a.amount);
  return breakdown;
}

const fallbackDashboardData: DashboardResponse = {
  netWorth: {
    current: fallbackNetWorthSummary.netWorth,
    currency: fallbackNetWorthSummary.currency,
    lastUpdated: new Date().toISOString(),
    totalAssets: fallbackNetWorthSummary.totalAssets,
    totalLiabilities: fallbackNetWorthSummary.totalLiabilities,
  },
  accounts: fallbackAccounts,
  recentTransactions: fallbackTransactions,
  activeLoans: fallbackLoans,
  monthlySpending: {
    month: new Date().toISOString().slice(0, 7),
    currency: fallbackNetWorthSummary.currency,
    breakdown: buildSpendingBreakdown(fallbackTransactions, fallbackLoans),
  },
};

export default async function DashboardPage() {
  const dashboardData = await fetchWithFallback<DashboardResponse>(
    "/api/dashboard",
    fallbackDashboardData
  );

  const netWorth = dashboardData.netWorth ?? fallbackDashboardData.netWorth;
  const netWorthCurrency = netWorth.currency ?? "USD";

  const accounts = (dashboardData.accounts?.length
    ? dashboardData.accounts
    : fallbackDashboardData.accounts) ?? fallbackDashboardData.accounts;

  const recentTransactions = (dashboardData.recentTransactions?.length
    ? dashboardData.recentTransactions
    : fallbackDashboardData.recentTransactions) ?? fallbackDashboardData.recentTransactions;

  const activeLoans = (dashboardData.activeLoans?.length
    ? dashboardData.activeLoans
    : fallbackDashboardData.activeLoans) ?? fallbackDashboardData.activeLoans;

  const spendingBreakdownSource =
    dashboardData.monthlySpending?.breakdown?.length
      ? dashboardData.monthlySpending.breakdown
      : buildSpendingBreakdown(recentTransactions, activeLoans);

  const spendingCurrency =
    dashboardData.monthlySpending?.currency ?? netWorthCurrency;

  const totalSpending = spendingBreakdownSource.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const spendingChartData = spendingBreakdownSource.map((item, index) => ({
    label: item.label,
    value: item.amount,
    color:
      categoryColors[item.label] ?? fallbackColors[index % fallbackColors.length],
  }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            High-level overview of your accounts, transactions, and loans.
          </p>
        </div>
        <Link
          href="/reports"
          className="hidden rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700 sm:inline-flex"
        >
          View Reports
        </Link>
      </div>

      <Widget title="Net Worth Overview">
        <div className="rounded-3xl bg-slate-900 px-6 py-8 text-white">
          <div className="space-y-4 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-300">
              Current Net Worth
            </p>
            <p className="text-4xl font-semibold">
              {formatCurrency(netWorth.current, netWorthCurrency)}
            </p>
            <p className="text-sm text-slate-300 text-center">
              Monthly snapshot ready to be replaced with live data once the backend is connected.
            </p>
          </div>
        </div>
      </Widget>

      <div className="grid gap-6 lg:grid-cols-3">
        <Widget title="My Accounts">
          <ul className="flex flex-col gap-3">
            {accounts.map((account) => (
              <li key={account.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-800">{account.name}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {account.type}
                  </p>
                </div>
                <p className="font-semibold text-slate-900">
                  {formatCurrency(account.balance, account.currency ?? netWorthCurrency)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/accounts#add-account"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              Add Account
            </Link>
            <Link
              href="/transactions#new-transaction"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              New Transaction
            </Link>
          </div>
        </Widget>

        <Widget title="Recent Transactions">
          <ul className="flex flex-col gap-4">
            {recentTransactions.map((transaction) => {
              const isIncome = transaction.type === "income";
              const amountClass = isIncome ? "text-emerald-600" : "text-rose-600";
              const amountPrefix = isIncome ? "+" : "";

              return (
                <li key={transaction.id} className="flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{transaction.category}</p>
                    <p className="text-xs text-slate-400">
                      {transaction.description} · {transaction.accountName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(transaction.transactionDate).toLocaleDateString()}
                    </p>
                  </div>
                  <p className={`font-semibold ${amountClass}`}>
                    {amountPrefix}
                    {formatCurrency(
                      Math.abs(transaction.amount),
                      transaction.currency ?? netWorthCurrency
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </Widget>

        <Widget title="Active Loans">
          <ul className="flex flex-col gap-4 text-sm">
            {activeLoans.map((loan) => (
              <li key={loan.id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-800">{loan.name}</p>
                  <p className="text-xs text-slate-400">
                    {loan.direction === "received" ? "Borrowed from" : "Lent to"} {loan.counterparty}
                  </p>
                  <p className="text-xs text-slate-400">Account: {loan.accountName}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    {formatCurrency(loan.amount, loan.currency ?? netWorthCurrency)}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Since {new Date(loan.startDate).toLocaleDateString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Widget>
      </div>

      <Widget title="Monthly Spending Breakdown">
        {spendingChartData.length === 0 ? (
          <p className="text-sm text-slate-500">No expenses recorded this month.</p>
        ) : (
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <DonutChart data={spendingChartData} />
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Total Monthly Spending
                </p>
                <p className="text-xl font-semibold text-slate-900">
                  {formatCurrency(totalSpending, spendingCurrency)}
                </p>
              </div>
              <ul className="flex flex-col gap-3 text-sm">
                {spendingChartData.map((item) => {
                  const percentage = totalSpending
                    ? ((item.value / totalSpending) * 100).toFixed(1)
                    : "0.0";

                  return (
                    <li key={item.label} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="font-medium text-slate-700">{item.label}</span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          {formatCurrency(item.value, spendingCurrency)}
                        </span>
                      </div>
                      <span className="text-xs uppercase tracking-wide text-slate-400">
                        {percentage}% of spending
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </Widget>
    </div>
  );
}
