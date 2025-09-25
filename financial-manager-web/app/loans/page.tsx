import { Widget } from "@/components/ui/Widget";
import { activeLoans, accounts } from "@/data/staticData";

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function LoansPage() {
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
            {activeLoans.map((loan) => (
              <li key={loan.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">{loan.name}</p>
                    <p className="text-xs text-slate-400">
                      {loan.direction === "received" ? "Borrowed from" : "Given to"} {loan.counterparty}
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
              </li>
            ))}
          </ul>
        </Widget>

        <Widget title="Add Loan">
          <form className="flex flex-col gap-4 text-sm" noValidate>
            <div className="flex flex-col gap-1">
              <label htmlFor="loan-name" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Loan Name
              </label>
              <input
                id="loan-name"
                name="name"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="e.g. Home Renovation"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="loan-direction" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Direction
              </label>
              <select
                id="loan-direction"
                name="direction"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                defaultValue=""
              >
                <option value="" disabled>
                  Select direction
                </option>
                <option value="given">I gave a loan</option>
                <option value="received">I received a loan</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="loan-counterparty" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Counterparty
              </label>
              <input
                id="loan-counterparty"
                name="counterparty"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="e.g. Sunrise Bank"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="loan-amount" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Amount
              </label>
              <input
                id="loan-amount"
                name="amount"
                type="number"
                step="0.01"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="0.00"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="loan-account" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Account
              </label>
              <select
                id="loan-account"
                name="accountId"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                defaultValue=""
              >
                <option value="" disabled>
                  Select account
                </option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="loan-start-date" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Start Date
              </label>
              <input
                id="loan-start-date"
                name="startDate"
                type="date"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Save Loan
            </button>
          </form>
        </Widget>
      </div>
    </div>
  );
}
