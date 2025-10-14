import { Widget } from "@/components/ui/Widget";
import {  Account, CategoryPage, TransactionPage } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  recentTransactionsPage as fallbackTransactions,
  accounts as fallbackAccounts,
  categoriesPage as fallbackCategories,
} from "@/data/staticData";
import AddTransactionForm from "@/components/AddTransactionForm";

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default async function TransactionsPage() {

  const transactionData = await fetchWithFallback<TransactionPage>(
        "/api/transactions",
        fallbackTransactions
    );

    const accountData = await fetchWithFallback<Account[]>(
          "/api/accounts",
          fallbackAccounts
        );

    const categoriesData = await fetchWithFallback<CategoryPage>(
            "/api/categories",
            fallbackCategories
          );
    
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
            {transactionData.content.map((transaction) => {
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
                      {new Date(transaction.transactionDate).toLocaleDateString()}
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
          <AddTransactionForm accounts={accountData} categoriesData={categoriesData} />
        </Widget>
      </div>
    </div>
  );
}
