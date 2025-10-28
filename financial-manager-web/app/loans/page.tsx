import { cookies } from "next/headers";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, type Language, isLanguage } from "@/lib/language";
import { Widget } from "@/components/ui/Widget";
import { LoanPage, Account } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  activeLoansPage as fallbackLoans,
  accounts as fallbackAccounts,
} from "@/data/staticData";
import LoanFormsTabs from "@/components/LoanFormsTabs";
import LoanActions from "@/components/LoanActions"; // ⬅️ NEW

function formatCurrency(amount: number, currency = "USD", locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function LoansPage() {
  const cookieStore = await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language: Language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const isArabic = language === "ar";
  const translate = (english: string, arabic: string) => (isArabic ? arabic : english);
  const locale = isArabic ? "ar-EG" : "en-US";

  const loansData = await fetchWithFallback<LoanPage>("/api/loans", fallbackLoans);
  const accountsData = await fetchWithFallback<Account[]>("/api/accounts", fallbackAccounts);

  const formatCurrencyLocalized = (amount: number, currency = "USD") =>
    formatCurrency(amount, currency, locale);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {translate("Loans", "القروض")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {translate("Track loans you have issued or received and capture new loan agreements.", "تابع القروض التي منحتها أو استلمتها وسجّل اتفاقيات قروض جديدة.")}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title={translate("Active Loans", "القروض النشطة")}>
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
                        {translate("Account:", "الحساب:")} {loan.accountName ?? translate("Unassigned", "غير محدد")}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200">
                        {loan.loanType === "GIVEN" ? translate("Given", "ممنوح") : loan.loanType === "RECEIVED" ? translate("Received", "مستلم") : loan.loanType}
                    </span>
                    {/* Actions */}
                    <LoanActions loan={loan as any} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {typeof (loan as any).principalAmount === "number"
                      ? formatCurrencyLocalized((loan as any).principalAmount, "USD")
                      : (loan as any).principalAmount}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    {translate("Loan Date:", "تاريخ القرض:")} {loan.loanDate ? new Date(loan.loanDate).toLocaleDateString(locale) : "—"}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {translate("Status:", "الحالة:")} {loan.status ? (loan.status === "ACTIVE" ? translate("Active", "نشط") : loan.status === "PAID" ? translate("Paid", "مسدد") : loan.status) : "—"}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    {translate("Due Date:", "تاريخ الاستحقاق:")} {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString(locale) : "—"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Widget>

        <Widget title={translate("Manage Loans", "إدارة القروض")}>
          <LoanFormsTabs accounts={accountsData} loans={loansData.content} />
        </Widget>
      </div>
    </div>
  );
}
