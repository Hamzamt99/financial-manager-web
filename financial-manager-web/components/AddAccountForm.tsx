"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AddData } from "@/lib/api";
import { useLanguage } from "@/components/lang/LanguageContext";

type FormState = {
  name: string;
  type: string;
  initialBalance: string;
  currency: string;
};

export default function AddAccountForm() {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [form, setForm] = useState<FormState>({
    name: "",
    type: "WALLET",
    initialBalance: "",
    currency: "USD",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.name.trim()) {
      setError(isArabic ? "اسم الحساب مطلوب." : "Account name is required.");
      return;
    }

    setLoading(true);

    const payload = {
      name: form.name.trim(),
      type: form.type,
      initialBalance: parseFloat(form.initialBalance || "0"),
      currency: form.currency || "USD",
    };

    try {
      // generic POST that returns the created account typed as `any` (or better strongly-type with your Account type)
      await AddData<any>("/api/accounts", payload);

      setSuccess(isArabic ? "تم إنشاء الحساب بنجاح." : "Account created successfully.");
      setForm({ name: "", type: "WALLET", initialBalance: "0.00", currency: "USD" });

      // Refresh to re-run server component fetch
      router.refresh();
    } catch (err: any) {
      console.error("Create account failed:", err);
      setError(
        err?.message ?? (isArabic ? "تعذر إنشاء الحساب." : "Failed to create account.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4 text-sm" noValidate onSubmit={onSubmit} id="add-account">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="account-name"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "اسم الحساب" : "Account Name"}
        </label>
        <input
          id="account-name"
          name="name"
          value={form.name}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "مثال: صندوق الطوارئ" : "e.g. Emergency Fund"}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="account-type"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "نوع الحساب" : "Account Type"}
        </label>
        <select
          id="account-type"
          name="type"
          value={form.type}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
        >
          <option value="WALLET">{isArabic ? "محفظة / نقد" : "Wallet / Cash"}</option>
          <option value="SAVINGS">{isArabic ? "ادخار" : "Savings"}</option>
          <option value="INVESTMENT">{isArabic ? "استثمار" : "Investment"}</option>
          <option value="CREDIT">{isArabic ? "بطاقة ائتمان" : "Credit"}</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="initial-balance"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الرصيد الافتتاحي" : "Initial Balance"}
        </label>
        <input
          id="initial-balance"
          name="initialBalance"
          type="number"
          step="0.01"
          value={form.initialBalance}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder="0.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="currency"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "العملة" : "Currency"}
        </label>
        <input
          id="currency"
          name="currency"
          value={form.currency}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder="USD"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {loading ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : isArabic ? "حفظ الحساب" : "Save Account"}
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
