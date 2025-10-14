import { Widget } from "@/components/ui/Widget";
import { Account, accounts } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  accounts as fallbackAccounts,
} from "@/data/staticData";
import AddAccountForm from "@/components/AddAccountForm";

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
        <h1 className="text-2xl font-semibold text-slate-900">Accounts</h1>
        <p className="text-sm text-slate-500">
          Review existing accounts and capture new ones for future synchronization with the backend.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Existing Accounts">
          <ul className="flex flex-col gap-3 text-sm">
            {accountData?.map((account: any) => (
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
          <AddAccountForm />
        </Widget>
      </div>
    </div>
  );
}
