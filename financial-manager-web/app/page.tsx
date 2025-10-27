import Link from "next/link";
import { Widget } from "@/components/ui/Widget";
import { DonutChart } from "@/components/ui/DonutChart";
import NetWorthTabs from "@/components/NetWorthTabs";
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

type NetWorthWithLoansResponse = {
  total?: number;
  currency?: string;
  lastUpdated?: string;
  outstandingLoans?: {
    given?: number;
    received?: number;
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

function formatCurrencyWithSign(amount: number, currency = "USD") {
  if (!Number.isFinite(amount)) {
    return formatCurrency(0, currency);
  }
  if (amount === 0) {
    return formatCurrency(0, currency);
  }
  const formatted = formatCurrency(Math.abs(amount), currency);
  return amount > 0 ? `+${formatted}` : `-${formatted}`;
}

function formatTimestamp(value?: string) {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return `Updated ${parsed.toLocaleString()}`;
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

const fallbackLoanTotals = fallbackLoans.reduce(
  (acc, loan) => {
    if (loan.direction === "given") {
      acc.given += loan.amount;
    } else if (loan.direction === "received") {
      acc.received += loan.amount;
    }
    return acc;
  },
  { given: 0, received: 0 }
);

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

const fallbackNetWorthWithLoans: NetWorthWithLoansResponse = {
  total:
    fallbackNetWorthSummary.netWorth +
    fallbackLoanTotals.given -
    fallbackLoanTotals.received,
  currency: fallbackNetWorthSummary.currency,
  lastUpdated: new Date().toISOString(),
  outstandingLoans: fallbackLoanTotals,
};

export default async function DashboardPage() {
  const [dashboardData, netWorthWithLoansData] = await Promise.all([
    fetchWithFallback<DashboardResponse>("/api/dashboard", fallbackDashboardData),
    fetchWithFallback<NetWorthWithLoansResponse>(
      "/api/net-worth/total",
      fallbackNetWorthWithLoans
    ),
  ]);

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

  const netWorthWithLoans =
    netWorthWithLoansData ?? fallbackNetWorthWithLoans;

  const outstandingGivenFromApi =
    typeof netWorthWithLoans?.outstandingLoans?.given === "number"
      ? netWorthWithLoans.outstandingLoans.given
      : undefined;
  const outstandingReceivedFromApi =
    typeof netWorthWithLoans?.outstandingLoans?.received === "number"
      ? netWorthWithLoans.outstandingLoans.received
      : undefined;

  const outstandingGiven =
    outstandingGivenFromApi ??
    activeLoans
      .filter((loan) => loan.direction === "given")
      .reduce((sum, loan) => sum + loan.amount, 0);

  const outstandingReceived =
    outstandingReceivedFromApi ??
    activeLoans
      .filter((loan) => loan.direction === "received")
      .reduce((sum, loan) => sum + loan.amount, 0);

  const loanImpact = outstandingGiven - outstandingReceived;
  const totalNetWorthAmount =
    typeof netWorthWithLoans?.total === "number"
      ? netWorthWithLoans.total
      : netWorth.current + loanImpact;
  const totalVsCurrent = totalNetWorthAmount - netWorth.current;
  const totalNetWorthCurrency =
    netWorthWithLoans?.currency ?? netWorthCurrency;

  const totalAssetsRaw = (netWorth as Record<string, unknown>).totalAssets;
  const totalLiabilitiesRaw = (netWorth as Record<string, unknown>)
    .totalLiabilities;

  const totalAssets =
    typeof totalAssetsRaw === "number" ? totalAssetsRaw : undefined;
  const totalLiabilities =
    typeof totalLiabilitiesRaw === "number" ? totalLiabilitiesRaw : undefined;

  const currentMeta: {
    label: string;
    value: string;
    tone?: "default" | "positive" | "negative";
  }[] = [];

  if (typeof totalAssets === "number") {
    currentMeta.push({
      label: "Total Assets",
      value: formatCurrency(totalAssets, netWorthCurrency),
      tone: "positive",
    });
  }

  if (typeof totalLiabilities === "number") {
    currentMeta.push({
      label: "Total Liabilities",
      value: formatCurrency(totalLiabilities, netWorthCurrency),
      tone: "negative",
    });
  }

  const totalMeta: {
    label: string;
    value: string;
    tone?: "default" | "positive" | "negative";
  }[] = [
    {
      label: "Loans Given",
      value: formatCurrency(outstandingGiven, totalNetWorthCurrency),
      tone: "positive",
    },
    {
      label: "Loans Received",
      value: formatCurrency(outstandingReceived, totalNetWorthCurrency),
      tone: "negative",
    },
  ];

  if (outstandingGiven !== 0 || outstandingReceived !== 0) {
    totalMeta.push({
      label: "Net Loan Impact",
      value: formatCurrencyWithSign(loanImpact, totalNetWorthCurrency),
      tone: loanImpact >= 0 ? "positive" : "negative",
    });
  }

  const changeTone: "default" | "positive" | "negative" =
    totalVsCurrent === 0
      ? "default"
      : totalVsCurrent > 0
      ? "positive"
      : "negative";

  totalMeta.push({
    label: "Change vs Current",
    value: formatCurrencyWithSign(totalVsCurrent, totalNetWorthCurrency),
    tone: changeTone,
  });

  const netWorthTabs = [
    {
      id: "current",
      label: "Current",
      heading: "Current Net Worth",
      amount: formatCurrency(netWorth.current, netWorthCurrency),
      caption:
        "Monthly snapshot ready to be replaced with live data once the backend is connected.",
      lastUpdatedLabel: formatTimestamp(netWorth.lastUpdated),
      meta: currentMeta,
    },
    {
      id: "total",
      label: "Total",
      heading: "Total Net Worth (Loans Included)",
      amount: formatCurrency(totalNetWorthAmount, totalNetWorthCurrency),
      caption: "Includes outstanding loans you have lent and borrowed.",
      lastUpdatedLabel: formatTimestamp(
        netWorthWithLoans?.lastUpdated ?? netWorth.lastUpdated
      ),
      meta: totalMeta,
    },
  ];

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
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            High-level overview of your accounts, transactions, and loans.
          </p>
        </div>
        <Link
          href="/reports"
          className="hidden rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 sm:inline-flex"
        >
          View Reports
        </Link>
      </div>

      <Widget title="Net Worth Overview">
        <NetWorthTabs tabs={netWorthTabs} />
      </Widget>

      <div className="grid gap-6 lg:grid-cols-3">
        <Widget title="My Accounts">
          <ul className="flex flex-col gap-3">
            {accounts.map((account) => (
              <li key={account.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-100">
                    {account.name}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    {account.type}
                  </p>
                </div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(account.balance, account.currency ?? netWorthCurrency)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/accounts#add-account"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              Add Account
            </Link>
            <Link
              href="/transactions#new-transaction"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              New Transaction
            </Link>
          </div>
        </Widget>

        <Widget title="Recent Transactions">
          <ul className="flex flex-col gap-4">
            {recentTransactions.map((transaction) => {
              const isIncome = transaction.type === "income";
              const amountClass = isIncome
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400";
              const amountPrefix = isIncome ? "+" : "";

              return (
                <li key={transaction.id} className="flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      {transaction.category}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {transaction.description} · {transaction.accountName}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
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
                  <p className="font-medium text-slate-800 dark:text-slate-100">
                    {loan.name}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    {loan.direction === "received" ? "Borrowed from" : "Lent to"} {loan.personName}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Account: {loan.accountName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(loan.amount, loan.currency ?? netWorthCurrency)}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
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
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No expenses recorded this month.
          </p>
        ) : (
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <DonutChart data={spendingChartData} />
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Total Monthly Spending
                </p>
                <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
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
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {item.label}
                          </span>
                        </div>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatCurrency(item.value, spendingCurrency)}
                        </span>
                      </div>
                      <span className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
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
