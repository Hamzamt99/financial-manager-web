"use client";

import React, { useState } from "react";
import { useLanguage } from "@/components/lang/LanguageContext";
import { useRouter } from "next/navigation";
import { AddData } from "@/lib/api";

type FormState = {
  name: string;
  type: "INCOME" | "EXPENSE" | "TRANSFER" |"";
  description: string;
};

export default function AddCategoryForm() {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [form, setForm] = useState<FormState>({ name: "", type: "", description: "" });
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
      setError(isArabic ? "اسم الفئة مطلوب." : "Category name is required.");
      return;
    }
    if (!form.type) {
      setError(isArabic ? "نوع الفئة مطلوب." : "Category type is required.");
      return;
    }

    setLoading(true);

    const payload = {
      name: form.name.trim(),
      // normalize type to lowercase if your backend expects that
      type: String(form.type),
      description: form.description,
    };

    try {
      await AddData<any>("/api/categories", payload);
      setSuccess(isArabic ? "تم إنشاء الفئة." : "Category created.");
      setForm({ name: "", type: "", description: "" });
      // refresh server-side data (re-run server fetch)
      router.refresh();
    } catch (err: any) {
      console.error("Create category failed:", err);
      setError(err?.message ?? (isArabic ? "تعذر إنشاء الفئة." : "Failed to create category."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4 text-sm" noValidate onSubmit={onSubmit} id="add-category-form">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="category-name"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "اسم الفئة" : "Category Name"}
        </label>
        <input
          id="category-name"
          name="name"
          value={form.name}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "مثال: الاشتراكات" : "e.g. Subscriptions"}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="category-type"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "نوع الفئة" : "Category Type"}
        </label>
        <select
          id="category-type"
          name="type"
          value={form.type}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          required
        >
          <option value="" disabled>
            {isArabic ? "اختر النوع" : "Select type"}
          </option>
          <option value="INCOME">{isArabic ? "دخل" : "Income"}</option>
          <option value="EXPENSE">{isArabic ? "مصروف" : "Expense"}</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="description"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الوصف" : "Description"}
        </label>
        <input
          id="description"
          name="description"
          value={form.description}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "مثال: الفواتير المتكررة" : "e.g. Recurring bills"}
          required
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {loading ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : isArabic ? "حفظ الفئة" : "Save Category"}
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
