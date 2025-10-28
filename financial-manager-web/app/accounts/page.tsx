import { cookies } from "next/headers";
import { Widget } from "@/components/ui/Widget";
import type { Account } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import { accounts as fallbackAccounts } from "@/data/staticData";
import AddAccountForm from "@/components/AddAccountForm";
import AccountActions from "@/components/AccountActions";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, type Language, isLanguage } from "@/lib/language";

function formatCurrency(amount: number, currency = "USD", locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function AccountsPage() {
  const cookieStore = await await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language: Language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const isArabic = language === "ar";
  const translate = (english: string, arabic: string) => (isArabic ? arabic : english);
  const locale = isArabic ? "ar-EG" : "en-US";

  const accountData = await fetchWithFallback<Account[]>(
    "/api/accounts",
    fallbackAccounts
  );

  const formatCurrencyLocalized = (amount: number, currency = "USD") =>
    formatCurrency(amount, currency, locale);

  const getTypeLabel = (typeValue: unknown) => {
    if (!typeValue || typeof typeValue !== "string") {
      return translate("Unknown", "غير معروف");
    }
    const value = typeValue.toUpperCase();
    if (value === "WALLET" || value === "CASH") {
      return translate("Wallet / Cash", "محفظة / نقد");
    }
    if (value === "SAVINGS" || value === "SAVING") {
      return translate("Savings", "ادخار");
    }
    if (value === "INVESTMENT") {
      return translate("Investment", "استثمار");
    }
    if (value === "CREDIT" || value === "CREDIT_CARD") {
      return translate("Credit", "بطاقة ائتمان");
    }
    return typeValue;
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {translate("Accounts", "الحسابات")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {translate(
            "Review existing accounts and capture new ones for future synchronization with the backend.",
            "راجع الحسابات الحالية وسجّل حسابات جديدة للمزامنة المستقبلية مع الواجهة الخلفية."
          )}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title={translate("Existing Accounts", "الحسابات الحالية")}>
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
                      {getTypeLabel(account.type)}
                    </p>
                  </div>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrencyLocalized(balanceValue, currencyValue)}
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

        <Widget title={translate("Add Account", "إضافة حساب")}>
          <AddAccountForm />
        </Widget>
      </div>
    </div>
  );
}
