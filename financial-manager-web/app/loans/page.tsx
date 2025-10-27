import { Widget } from "@/components/ui/Widget";
import { LoanPage, Account } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  activeLoansPage as fallbackLoans,
  accounts as fallbackAccounts,
} from "@/data/staticData";
import AddLoanForm from "@/components/AddLoanForm";
import LoanActions from "@/components/LoanActions"; // ⬅️ NEW

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function LoansPage() {
  const loansData = await fetchWithFallback<LoanPage>("/api/loans", fallbackLoans);
  const accountsData = await fetchWithFallback<Account[]>("/api/accounts", fallbackAccounts);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Loans
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track loans you have issued or received and capture new loan agreements.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Active Loans">
          <ul className="flex flex-col gap-4 text-sm">
            {loansData.content.map((loan) => (
              <li
                key={loan.id}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      {loan.personName}
                    </p>
                    {loan.accountName ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        Account: {loan.accountName}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200">
                      {loan.loanType}
                    </span>
                    {/* Actions */}
                    <LoanActions loan={loan as any} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {typeof (loan as any).principalAmount === "number"
                      ? formatCurrency((loan as any).principalAmount, "USD")
                      : (loan as any).principalAmount}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Loan Date: {loan.loanDate ? new Date(loan.loanDate).toLocaleDateString() : "—"}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Status: {loan.status ?? "—"}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Due Date: {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : "—"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Widget>

        <Widget title="Add Loan">
          <AddLoanForm accounts={accountsData} />
        </Widget>
      </div>
    </div>
  );
}
