import { Widget } from "@/components/ui/Widget";
import { LoanPage, Account } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  activeLoansPage as fallbackLoans,
  accounts as fallbackAccounts,
} from "@/data/staticData";
import AddLoanForm from "@/components/AddLoanForm";

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function LoansPage() {

  const loansData = await fetchWithFallback<LoanPage>(
    "/api/loans",
    fallbackLoans
  );

  const accountsData = await fetchWithFallback<Account[]>(
    "/api/accounts",
    fallbackAccounts
  );
      
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900">Loans</h1>
        <p className="text-sm text-slate-500">
          Track loans you have issued or received and capture new loan agreements.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Active Loans">
          <ul className="flex flex-col gap-4 text-sm">
            {loansData.content.map((loan) => (
              <li key={loan.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">{loan.name}</p>
                    <p className="text-xs text-slate-400">
                      {loan.direction === "received" ? "Borrowed from" : "Given to"} {loan.personName}
                    </p>
                    <p className="text-xs text-slate-400">Account: {loan.accountName}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                      loan.direction === "received"
                        ? "bg-sky-100 text-sky-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {loan.direction === "received" ? "Borrowed" : "Lent"}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900">
                    {formatCurrency(loan.amount, loan.currency)}
                  </p>
                  <p className="text-xs text-slate-400">
                    Start Date: {new Date(loan.startDate).toLocaleDateString()}
                  </p>
                </div>
                  <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900">
                    {formatCurrency(loan.amount, loan.currency)}
                  </p>
                  <p className="text-xs text-slate-400">
                    Due Date: {new Date(loan.dueDate).toLocaleDateString()}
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
