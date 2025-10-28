"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/lang/LanguageContext";
import { useRouter } from "next/navigation";
import { AddData } from "@/lib/api";
import type { Account } from "@/data/staticData";

type Props = {
  accounts: Account[];
};

type FormState = {
  personName: string;
  loanType: string; // Adjust options to match your Loan.LoanType enum
  principalAmount: string;
  accountId: string;
  loanDate: string;
  dueDate: string;
  email: string;
  phoneNumber: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toLocalDateTimeInputValue(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

// Convert parseable date/string to local YYYY-MM-DDTHH:mm:ss
function toLocalYYYYMMDDTHHMMSS(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  if (isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function AddLoanForm({ accounts }: Props) {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [form, setForm] = useState<FormState>({
    personName: "",
    loanType: "",            // REQUIRED (enum)
    principalAmount: "", // REQUIRED
    accountId: "",           // REQUIRED
    loanDate: toLocalDateTimeInputValue(new Date()), // REQUIRED
    dueDate: "",
    email: "",
    phoneNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    router.prefetch("/accounts#add-account");
  }, [router]);

  useEffect(() => {
    if (!accounts.length) return;
    setForm((state) => {
      if (state.accountId) return state;
      const firstId = accounts[0]?.id;
      return firstId !== undefined
        ? { ...state, accountId: String(firstId) }
        : state;
    });
  }, [accounts]);

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.personName.trim()) {
      setError(isArabic ? "اسم الشخص مطلوب." : "Person name is required.");
      return;
    }
    if (!form.loanType) {
      setError(isArabic ? "نوع القرض مطلوب." : "Loan type is required.");
      return;
    }

    const principal = parseFloat(form.principalAmount || "0");
    if (Number.isNaN(principal) || principal <= 0) {
      setError(isArabic ? "يجب أن يكون مبلغ القرض رقمًا موجبًا." : "Principal amount must be a positive number.");
      return;
    }
    if (!form.accountId) {
      setError(isArabic ? "الحساب مطلوب." : "Account is required.");
      return;
    }

    const formattedLoanDate = toLocalYYYYMMDDTHHMMSS(form.loanDate);
    if (!formattedLoanDate) {
      setError(isArabic ? "تاريخ القرض غير صالح." : "Loan date is invalid.");
      return;
    }
    const formattedDueDate = form.dueDate
      ? toLocalYYYYMMDDTHHMMSS(form.dueDate)
      : null;

    setLoading(true);
    try {
      const payload = {
        personName: form.personName.trim(),
        loanType: form.loanType,                 // Loan.LoanType enum value
        principalAmount: principal,              // maps to DTO principalAmount
        accountId: Number(form.accountId),
        loanDate: formattedLoanDate,             // Local YYYY-MM-DDTHH:mm:ss
        dueDate: formattedDueDate,               // Optional
        email: form.email || undefined,          // Optional
        phoneNumber: form.phoneNumber || undefined, // Optional
        // You can also send description/notes/isUrgent/etc. if you add fields
      };

      await AddData<any>("/api/loans", payload);
      setSuccess(isArabic ? "تم حفظ القرض." : "Loan saved.");
      setForm({
        personName: "",
        loanType: "",
        principalAmount: "0.00",
        accountId: "",
        loanDate: toLocalDateTimeInputValue(new Date()),
        dueDate: "",
        email: "",
        phoneNumber: "",
      });
      router.refresh();
    } catch (err: any) {
      console.error("Create loan failed:", err);
      setError(err?.message ?? (isArabic ? "تعذر إنشاء القرض." : "Failed to create loan."));
  } finally {
    setLoading(false);
  }
}

  if (!accounts.length) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
        <div>
          <p className="text-base font-semibold">{isArabic ? "أضف حسابًا أولاً" : "Add an account first"}</p>
          <p className="mt-1 text-sm">
            {isArabic ? "يجب ربط القروض بحساب. أنشئ حسابًا قبل تسجيل القرض." : "Loans must be linked to an account. Create an account before recording a loan."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/accounts#add-account")}
          className="inline-flex w-fit items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {isArabic ? "الانتقال إلى إضافة حساب" : "Go to Add Account"}
        </button>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4 text-sm" noValidate onSubmit={onSubmit} id="add-loan-form">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="personName"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "اسم الشخص" : "Person Name"}
        </label>
        <input
          id="personName"
          name="personName"
          value={form.personName}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "مثال: محمد علي" : "e.g. John Doe"}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="loanType"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "نوع القرض" : "Loan Type"}
        </label>
        <select
          id="loanType"
          name="loanType"
          value={form.loanType}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          required
        >
          <option value="" disabled>{isArabic ? "اختر نوع القرض" : "Select loan type"}</option>
          {/* Adjust these options to exactly match Loan.LoanType on the backend */}
          <option value="LENT">{isArabic ? "ممنوح (أعرت المال)" : "Given (You lent money)"}</option>
          <option value="BORROWED">{isArabic ? "مستلم (اقترضت المال)" : "Received (You borrowed money)"}</option>
          {/* Example additional types if you have them:
          <option value="PERSONAL">Personal</option>
          <option value="BUSINESS">Business</option>
          */}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="principalAmount"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "المبلغ الأساسي" : "Principal Amount"}
        </label>
        <input
          id="principalAmount"
          name="principalAmount"
          type="number"
          step="0.01"
          value={form.principalAmount}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder="0.00"
          required
        />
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
          <option value="" disabled>{isArabic ? "اختر الحساب" : "Select account"}</option>
          {accounts.map((account) => (
            <option key={account.id} value={String(account.id)}>
              {account.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="loanDate"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "تاريخ ووقت القرض" : "Loan Date & Time"}
        </label>
        <input
          id="loanDate"
          name="loanDate"
          type="datetime-local"
          value={form.loanDate}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          required
        />
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {isArabic ? "يُرسل بالتنسيق" : "Sent as"} <code>YYYY-MM-DDTHH:mm:ss</code> {isArabic ? "(بالتوقيت المحلي)." : "(local time)."}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="dueDate"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "تاريخ ووقت الاستحقاق (اختياري)" : "Due Date & Time (optional)"}
        </label>
        <input
          id="dueDate"
          name="dueDate"
          type="datetime-local"
          value={form.dueDate}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        />
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {isArabic ? "يُرسل بالتنسيق" : "Sent as"} <code>YYYY-MM-DDTHH:mm:ss</code> {isArabic ? "(بالتوقيت المحلي)." : "(local time)."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="email"
            className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            {isArabic ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder={isArabic ? "example@domain.com" : "john.doe@example.com"}
            className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="phoneNumber"
            className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            {isArabic ? "رقم الهاتف (اختياري)" : "Phone (optional)"}
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            value={form.phoneNumber}
            onChange={onChange}
            placeholder={isArabic ? "+96279XXXXXXX" : "+96279XXXXXXX"}
            className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {loading ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : isArabic ? "حفظ القرض" : "Save Loan"}
        </button>

        {success ? (
          <p className="text-sm text-emerald-600 dark:text-emerald-400">
            {success}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
        ) : null}
      </div>
    </form>
  );
}
