import { Widget } from "@/components/ui/Widget";
import { accounts, recentTransactions } from "@/data/staticData";

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function TransactionsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900">Transactions</h1>
        <p className="text-sm text-slate-500">
          Browse recent activity and queue new transactions for future API submission.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Transaction History">
          <ul className="flex flex-col gap-4 text-sm">
            {recentTransactions.map((transaction) => {
              const isIncome = transaction.type === "income";
              const amountClass = isIncome ? "text-emerald-600" : "text-rose-600";
              const amountPrefix = isIncome ? "+" : "";

              return (
                <li key={transaction.id} className="flex items-start justify-between gap-4">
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

        <Widget title="Add Transaction">
          <form className="flex flex-col gap-4 text-sm" noValidate id="new-transaction">
            <div className="flex flex-col gap-1">
              <label htmlFor="transaction-type" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Type
              </label>
              <select
                id="transaction-type"
                name="type"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                defaultValue=""
              >
                <option value="" disabled>
                  Select type
                </option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="transaction-amount" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Amount
              </label>
              <input
                id="transaction-amount"
                name="amount"
                type="number"
                step="0.01"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="0.00"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="transaction-category" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Category
              </label>
              <input
                id="transaction-category"
                name="category"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="e.g. Groceries"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="transaction-account" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Account
              </label>
              <select
                id="transaction-account"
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
            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Save Transaction
            </button>
          </form>
        </Widget>
      </div>
    </div>
  );
}
