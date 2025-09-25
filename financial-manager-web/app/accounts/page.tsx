import { Widget } from "@/components/ui/Widget";
import { accounts } from "@/data/staticData";

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function AccountsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900">Accounts</h1>
        <p className="text-sm text-slate-500">
          Review existing accounts and capture new ones for future synchronization with the backend.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Existing Accounts">
          <ul className="flex flex-col gap-3 text-sm">
            {accounts.map((account) => (
              <li key={account.id} className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="font-medium text-slate-800">{account.name}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-400">{account.type}</p>
                </div>
                <p className="font-semibold text-slate-900">
                  {formatCurrency(account.balance, account.currency)}
                </p>
              </li>
            ))}
          </ul>
        </Widget>

        <Widget title="Add Account">
          <form className="flex flex-col gap-4 text-sm" noValidate id="add-account">
            <div className="flex flex-col gap-1">
              <label htmlFor="account-name" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Account Name
              </label>
              <input
                id="account-name"
                name="name"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="e.g. Emergency Fund"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="account-type" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Account Type
              </label>
              <select
                id="account-type"
                name="type"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                defaultValue=""
              >
                <option value="" disabled>
                  Select type
                </option>
                <option value="cash">Cash / Checking</option>
                <option value="savings">Savings</option>
                <option value="investment">Investment</option>
                <option value="credit">Credit</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="initial-balance" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Initial Balance
              </label>
              <input
                id="initial-balance"
                name="initialBalance"
                type="number"
                step="0.01"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="0.00"
              />
            </div>
            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Save Account
            </button>
          </form>
        </Widget>
      </div>
    </div>
  );
}
