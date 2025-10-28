import { cookies } from "next/headers";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, type Language, isLanguage } from "@/lib/language";
import { Widget } from "@/components/ui/Widget";
import { Account, CategoryContent, CategoryPage, TransactionPage } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  recentTransactionsPage as fallbackTransactions,
  accounts as fallbackAccounts,
  categoriesPage as fallbackCategories,
} from "@/data/staticData";
import AddTransactionForm from "@/components/AddTransactionForm";
import TransactionActions from "@/components/TransactionActions";

const createFormatter = (locale: string) =>
  new Intl.NumberFormat(locale, {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function mapCategories(categories: CategoryPage): CategoryContent[] {
  if (!categories) return [];
  if (Array.isArray((categories as any).content)) return (categories as any).content;
  if (Array.isArray((categories as any).categories)) return (categories as any).categories;
  if (Array.isArray((categories as any).items)) return (categories as any).items;
  if (Array.isArray((categories as any).data)) return (categories as any).data;
  return [];
}

export default async function TransactionsPage() {
  const cookieStore = await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language: Language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const isArabic = language === "ar";
  const translate = (english: string, arabic: string) => (isArabic ? arabic : english);
  const locale = isArabic ? "ar-EG" : "en-US";
  const formatter = createFormatter(locale);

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

  const categoryOptions = mapCategories(categoriesData).map((category: any) => ({
    id: category.id ?? category.value ?? category.key ?? category.name,
    name: category.name ?? category.label ?? category.title ?? String(category.id ?? ""),
    type: category.type,
  }));

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {translate("Transactions", "المعاملات")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {translate("Browse recent activity and queue new transactions for future API submission.", "استعرض النشاط الحديث وجهّز معاملات جديدة للإرسال عبر الواجهة البرمجية لاحقًا.")}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title={translate("Transaction History", "سجل المعاملات")}>
          <ul className="flex flex-col gap-4 text-sm">
            {transactionData.content.map((transaction) => {
              const typeValue = String(transaction.type ?? "").toLowerCase();
              const isIncome = typeValue === "income";
              const isTransfer = typeValue === "transfer";
              const amountClass = isIncome
                ? "text-emerald-600 dark:text-emerald-400"
                : isTransfer
                ? "text-slate-500 dark:text-slate-400"
                : "text-rose-600 dark:text-rose-400";
              const amountPrefix = isIncome ? "+" : isTransfer ? "" : "-";
              const amountValue = Number(transaction.amount ?? 0);
              const formattedAmount = formatter.format(Math.abs(amountValue));

              return (
                <li
                  key={transaction.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-100">
                        {transaction.category ?? translate("Unknown category", "فئة غير معروفة")}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        {transaction.description || translate("No description", "لا يوجد وصف")} · {transaction.accountName ?? translate("Unknown account", "حساب غير معروف")}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        {transaction.transactionDate
                          ? new Date(transaction.transactionDate).toLocaleString(locale)
                          : "—"}
                      </p>
                    </div>
                    <p className={`text-base font-semibold ${amountClass}`}>
                      {amountPrefix}
                      {formattedAmount}
                    </p>
                  </div>
                  <div className="mt-3">
                    <TransactionActions
                      transaction={transaction as any}
                      accounts={accountData}
                      categories={categoryOptions}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Widget>

        <Widget title={translate("Add Transaction", "إضافة معاملة")}>
          <AddTransactionForm accounts={accountData} categoriesData={categoriesData} />
        </Widget>
      </div>
    </div>
  );
}
