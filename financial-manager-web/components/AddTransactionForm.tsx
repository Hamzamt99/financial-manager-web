"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AddData } from "@/lib/api";
import { useLanguage } from "@/components/lang/LanguageContext";
import type { Account, CategoryPage } from "@/data/staticData";

type Props = {
  accounts: Account[];
  categoriesData: CategoryPage;
};

type FormState = {
  type: "EXPENSE" | "INCOME" | "TRANSFER" | "";
  amount: string;
  category: string;
  accountId: string;
  description: string;
  transactionDate: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function toLocalDateTimeInputValue(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function toLocalYYYYMMDDTHHMMSS(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  if (isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function extractCategories(categoriesData: any) {
  if (!categoriesData) return [];
  return (
    categoriesData.content ??
    categoriesData.categories ??
    categoriesData.items ??
    categoriesData.data ??
    []
  );
}

export default function AddTransactionForm({ accounts, categoriesData }: Props) {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [form, setForm] = useState<FormState>({
    type: "EXPENSE",
    amount: "",
    category: "",
    accountId: "",
    description: "",
    transactionDate: toLocalDateTimeInputValue(new Date()),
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

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.type) {
      setError(isArabic ? "النوع مطلوب." : "Type is required.");
      return;
    }
    if (!form.accountId) {
      setError(isArabic ? "الحساب مطلوب." : "Account is required.");
      return;
    }
    if (!form.category.trim()) {
      setError(isArabic ? "الفئة مطلوبة." : "Category is required.");
      return;
    }
    const amount = parseFloat(form.amount || "0");
    if (Number.isNaN(amount) || amount === 0) {
      setError(isArabic ? "يجب أن يكون المبلغ رقمًا غير صفري." : "Amount must be a non-zero number.");
      return;
    }

    setLoading(true);

    const formattedDate = toLocalYYYYMMDDTHHMMSS(form.transactionDate);

    const payload = {
      type: form.type,
      amount: amount,
      categoryId: form.category.trim(),
      accountId: Number(form.accountId),
      description: form.description?.trim() || "",
      transactionDate: formattedDate, 
    };

    try {
      await AddData<any>("/api/transactions", payload);
      setSuccess(isArabic ? "تم حفظ المعاملة." : "Transaction saved.");
      setForm({
        type: "EXPENSE",
        amount: "",
        category: "",
        accountId: "",
        description: "",
        transactionDate: toLocalDateTimeInputValue(new Date()),
      });

      router.refresh();
    } catch (err: any) {
      console.error("Add transaction failed:", err);
      setError(err?.message ?? (isArabic ? "تعذر حفظ المعاملة." : "Failed to save transaction."));
    } finally {
      setLoading(false);
    }
  }

  const categories = extractCategories(categoriesData) as any[];

  if (!accounts.length) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
        <div>
          <p className="text-base font-semibold">{isArabic ? "أضف حسابًا أولاً" : "Add an account first"}</p>
          <p className="mt-1 text-sm">
            {isArabic ? "تحتاج إلى وجود حساب واحد على الأقل قبل تسجيل المعاملات. أنشئ حسابًا للمتابعة." : "You need at least one account before you can record transactions. Create an account to continue."}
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
    <form className="flex flex-col gap-4 text-sm" noValidate onSubmit={onSubmit} id="new-transaction-client">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="transaction-type"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "النوع" : "Type"}
        </label>
        <select
          id="transaction-type"
          name="type"
          value={form.type}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        >
          <option value="" disabled>
            {isArabic ? "اختر النوع" : "Select type"}
          </option>
          <option value="INCOME">{isArabic ? "دخل" : "Income"}</option>
          <option value="EXPENSE">{isArabic ? "مصروف" : "Expense"}</option>
          <option value="TRANSFER">{isArabic ? "تحويل" : "Transfer"}</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="transaction-amount"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          المبلغ
        </label>
        <input
          id="transaction-amount"
          name="amount"
          type="number"
          step="0.01"
          value={form.amount}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder="0.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="transaction-category"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الفئة" : "Category"}
        </label>

        <select
          id="transaction-category"
          name="category"
          value={form.category}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        >
          <option value="" disabled>
            {isArabic ? "اختر الفئة" : "Select category"}
          </option>

          {categories.length === 0 ? (
            <option value="">{isArabic ? "لا توجد فئات" : "No categories"}</option>
          ) : (
            categories.map((c: any) => {
              const value = c.id ?? c.value ?? c.key ?? c.name ?? c.label ?? c.title ?? JSON.stringify(c);
              const label = c.name ?? c.label ?? c.title ?? c.text ?? String(value);
              return (
                <option key={value} value={String(value)}>
                  {label}
                </option>
              );
            })
          )}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="transaction-account"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الحساب" : "Account"}
        </label>
        <select
          id="transaction-account"
          name="accountId"
          value={form.accountId}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        >
          <option value="" disabled>
            {isArabic ? "اختر الحساب" : "Select account"}
          </option>
          {accounts.map((acc) => (
            <option key={acc.id} value={String(acc.id)}>
              {acc.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="transaction-date"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "التاريخ والوقت" : "Date & Time"}
        </label>
        <input
          id="transaction-date"
          name="transactionDate"
          type="datetime-local"
          value={form.transactionDate}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        />
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {isArabic ? "سيتم إرساله بالتنسيق" : "Will be sent as"} <code>YYYY-MM-DDTHH:mm:ss</code> {isArabic ? "(بالتوقيت المحلي)." : "(local time)."}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="transaction-description"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الوصف" : "Description"}
        </label>
        <textarea
          id="transaction-description"
          name="description"
          value={form.description}
          onChange={onChange}
          rows={2}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "ملاحظة اختيارية" : "Optional note"}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {loading ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : isArabic ? "حفظ المعاملة" : "Save Transaction"}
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
