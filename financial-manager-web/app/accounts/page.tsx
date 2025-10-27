import { Widget } from "@/components/ui/Widget";
import type { Account } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import { accounts as fallbackAccounts } from "@/data/staticData";
import AddAccountForm from "@/components/AddAccountForm";
import AccountActions from "@/components/AccountActions";

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function AccountsPage() {

  const accountData = await fetchWithFallback<Account[]>(
      "/api/accounts",
      fallbackAccounts
    );

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Accounts
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review existing accounts and capture new ones for future synchronization with the backend.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Existing Accounts">
          <ul className="flex flex-col gap-4 text-sm">
            {accountData?.map((account: any) => {
              const balanceValue =
                typeof account.balance === "number" ? account.balance : 0;
              const currencyValue = account.currency ?? "USD";

              return (
                <li
                  key={account.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <p className="font-medium text-slate-800 dark:text-slate-100">
                        {account.name}
                      </p>
                      <p className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                        {account.type}
                      </p>
                    </div>
                    <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(balanceValue, currencyValue)}
                    </p>
                  </div>
                  <div className="mt-3">
                    <AccountActions account={account} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Widget>

        <Widget title="Add Account">
          <AddAccountForm />
        </Widget>
      </div>
    </div>
  );
}
