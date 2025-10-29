"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/lang/LanguageContext";
import type { Account, LoanDto } from "@/data/staticData";
import { payLoanInstallment } from "@/lib/api";

type Props = {
  loans: LoanDto[];
  accounts: Account[];
};

type FormState = {
  loanId: string;
  accountId: string;
  amount: string;
  paidAt: string;
};

function formatLoanLabel(loan: LoanDto, isArabic: boolean) {
  const baseName = loan.personName || (isArabic ? "قرض بدون اسم" : "Unnamed loan");
  const amount = typeof loan.remainingAmount === "number" ? loan.remainingAmount : loan.principalAmount;
  const amountLabel =
    typeof amount === "number" ? amount.toLocaleString(isArabic ? "ar-EG" : "en-US", { minimumFractionDigits: 2 }) : amount;
  const status = loan.status ? ` • ${loan.status}` : "";
  return `${baseName}${loan.id ? ` (#${loan.id})` : ""} • ${amountLabel}${status}`;
}

export default function PayLoanInstallmentForm({ loans, accounts }: Props) {
  const { isArabic } = useLanguage();
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    loanId: "",
    accountId: "",
    amount: "",
    paidAt: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const sortedLoans = useMemo(() => {
    return [...loans].sort((a, b) => {
      const aDate = a.loanDate ? new Date(a.loanDate).getTime() : 0;
      const bDate = b.loanDate ? new Date(b.loanDate).getTime() : 0;
      return bDate - aDate;
    });
  }, [loans]);

  useEffect(() => {
    setForm((state) => {
      if (!state.loanId && sortedLoans[0]?.id !== undefined) {
        state = { ...state, loanId: String(sortedLoans[0].id) };
      }
      if (!state.accountId && accounts[0]?.id !== undefined) {
        state = { ...state, accountId: String(accounts[0].id) };
      }
      return state;
    });
  }, [sortedLoans, accounts]);

  const onChange: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement> = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.loanId) {
      setError(isArabic ? "اختر القرض الذي تريد السداد له." : "Select the loan you want to pay.");
      return;
    }
    if (!form.accountId) {
      setError(isArabic ? "اختر الحساب الذي سيتم السحب منه." : "Select the source account.");
      return;
    }
    const amount = parseFloat(form.amount || "0");
    if (Number.isNaN(amount) || amount <= 0) {
      setError(isArabic ? "أدخل مبلغًا صالحًا للسداد." : "Enter a valid payment amount.");
      return;
    }

    setLoading(true);
    try {
      const normalizedPaidAt =
        form.paidAt && form.paidAt.length === 16 ? `${form.paidAt}:00` : form.paidAt || undefined;

      await payLoanInstallment({
        loanId: form.loanId,
        accountId: form.accountId,
        amount,
        paidAt: normalizedPaidAt,
      });
      setSuccess(isArabic ? "تم تسجيل الدفعة." : "Installment recorded.");
      setForm((state) => ({ ...state, amount: "", paidAt: "" }));
      router.refresh();
    } catch (err: any) {
      console.error("Loan installment failed:", err);
      setError(err?.message ?? (isArabic ? "تعذر تسجيل الدفعة." : "Failed to record installment."));
    } finally {
      setLoading(false);
    }
  };

  if (!loans.length) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
        <p className="text-base font-semibold">
          {isArabic ? "لا توجد قروض للسداد" : "No loans available"}
        </p>
        <p className="text-sm">
          {isArabic
            ? "أضف قرضًا أولاً قبل تسجيل دفعة قسط."
            : "Add a loan before recording an installment payment."}
        </p>
      </div>
    );
  }

  if (!accounts.length) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
        <p className="text-base font-semibold">
          {isArabic ? "لا توجد حسابات مرتبطة" : "No accounts available"}
        </p>
        <p className="text-sm">
          {isArabic
            ? "أنشئ حسابًا ماليًا لخصم الدفعات منه."
            : "Create an account to deduct the payment from."}
        </p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4 text-sm" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-1">
        <label
          htmlFor="loanId"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "اختر القرض" : "Loan"}
        </label>
        <select
          id="loanId"
          name="loanId"
          value={form.loanId}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          required
        >
          <option value="">{isArabic ? "اختر قرضًا" : "Select a loan"}</option>
          {sortedLoans.map((loan) => (
            <option key={loan.id} value={loan.id}>
              {formatLoanLabel(loan, isArabic)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="accountId"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الحساب" : "Account"}
        </label>
        <select
          id="accountId"
          name="accountId"
          value={form.accountId}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          required
        >
          <option value="">{isArabic ? "اختر حسابًا" : "Select an account"}</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="amount"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "المبلغ" : "Amount"}
        </label>
        <input
          id="amount"
          name="amount"
          value={form.amount}
          onChange={onChange}
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="paidAt"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "تاريخ الدفع" : "Payment date"}
        </label>
        <input
          id="paidAt"
          name="paidAt"
          value={form.paidAt}
          onChange={onChange}
          type="datetime-local"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isArabic
            ? "اترك الحقل فارغًا لتسجيل وقت الدفع الحالي."
            : "Leave blank to record the payment with the current time."}
        </p>
      </div>

      {error ? <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-600 dark:text-emerald-400">{success}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        {loading ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : (isArabic ? "تسجيل الدفعة" : "Record Payment")}
      </button>
    </form>
  );
}
