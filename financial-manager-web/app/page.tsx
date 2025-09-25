import Link from "next/link";
import { Widget } from "@/components/ui/Widget";
import { DonutChart } from "@/components/ui/DonutChart";
import {
  accounts,
  recentTransactions,
  activeLoans,
  netWorthSummary,
} from "@/data/staticData";

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function DashboardPage() {
  const expenseTransactions = recentTransactions.filter(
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

  const loansGivenTotal = activeLoans
    .filter((loan) => loan.direction === "given")
    .reduce((total, loan) => total + loan.amount, 0);

  const spendingBreakdown = Object.entries(categorySpending).map(
    ([label, amount]) => ({
      label,
      amount,
    })
  );

  if (loansGivenTotal > 0) {
    spendingBreakdown.push({ label: "Loans Given", amount: loansGivenTotal });
  }

  spendingBreakdown.sort((a, b) => b.amount - a.amount);

  const totalSpending = spendingBreakdown.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const categoryColors: Record<string, string> = {
    Groceries: "#f97316",
    Utilities: "#6366f1",
    Dining: "#ef4444",
    "Loans Given": "#f59e0b",
  };

  const fallbackColors = ["#0f172a", "#334155", "#1d4ed8", "#0ea5e9", "#22c55e"];

  const spendingChartData = spendingBreakdown.map((item, index) => ({
    label: item.label,
    value: item.amount,
    color: categoryColors[item.label] ?? fallbackColors[index % fallbackColors.length],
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

      <div className="grid gap-6 lg:grid-cols-3">
        <Widget
          title="My Accounts"
          action={
            <div className="flex gap-2">
              <Link
                href="/accounts#add-account"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              >
                Add Account
              </Link>
              <Link
                href="/transactions#new-transaction"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              >
                New Transaction
              </Link>
            </div>
          }
        >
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
                  {formatCurrency(account.balance, account.currency)}
                </p>
              </li>
            ))}
          </ul>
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
                      {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                  <p className={`font-semibold ${amountClass}`}>
                    {amountPrefix}
                    {formatter.format(Math.abs(transaction.amount))}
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
                    {formatCurrency(loan.amount, loan.currency)}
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

      <Widget title="Net Worth Overview">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-100 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Assets</p>
            <p className="text-lg font-semibold text-slate-900">
              {formatCurrency(netWorthSummary.totalAssets, netWorthSummary.currency)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Liabilities</p>
            <p className="text-lg font-semibold text-slate-900">
              {formatCurrency(netWorthSummary.totalLiabilities, netWorthSummary.currency)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 p-4 text-white">
            <p className="text-xs uppercase tracking-wide text-slate-300">Current Net Worth</p>
            <p className="text-lg font-semibold">
              {formatCurrency(netWorthSummary.netWorth, netWorthSummary.currency)}
            </p>
          </div>
        </div>
      </Widget>

      <Widget title="Monthly Spending Breakdown">
        {spendingChartData.length === 0 ? (
          <p className="text-sm text-slate-500">No expenses recorded this month.</p>
        ) : (
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <DonutChart data={spendingChartData} />
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Total Monthly Spending</p>
                <p className="text-xl font-semibold text-slate-900">
                  {formatCurrency(totalSpending)}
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
                          {formatCurrency(item.value)}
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
