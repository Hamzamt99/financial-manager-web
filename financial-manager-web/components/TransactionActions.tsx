"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DeleteData, UpdateData } from "@/lib/api";
import { useLanguage } from "@/components/lang/LanguageContext";
import type { Account } from "@/data/staticData";

type CategoryOption = {
  id: string | number;
  name: string;
  type?: string;
};

type TransactionDto = {
  id: string | number;
  accountId?: string | number;
  accountName?: string;
  categoryId?: string | number;
  category?: string;
  amount?: number;
  type?: string;
  description?: string;
  transactionDate?: string;
};

type FormState = {
  type: "INCOME" | "EXPENSE" | "TRANSFER";
  amount: string;
  categoryId: string;
  accountId: string;
  description: string;
  transactionDate: string;
};

type TransactionActionsProps = {
  transaction: TransactionDto;
  accounts: Account[];
  categories: CategoryOption[];
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toLocalDateTimeInputValue(input?: string | Date) {
  const candidate =
    typeof input === "string" ? new Date(input) : input ?? new Date();
  const date = Number.isNaN(candidate.getTime()) ? new Date() : candidate;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toLocalYYYYMMDDTHHMMSS(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function normaliseType(value?: string): FormState["type"] {
  const upper = (value ?? "").toUpperCase();
  if (upper === "INCOME") return "INCOME";
  if (upper === "TRANSFER") return "TRANSFER";
  return "EXPENSE";
}

function createInitialFormState(
  transaction: TransactionDto,
  defaultAccountId: string,
  defaultCategoryId: string
): FormState {
  const amount =
    typeof transaction.amount === "number"
      ? transaction.amount.toString()
      : "0";

  return {
    type: normaliseType(transaction.type),
    amount,
    categoryId:
      (transaction.categoryId !== undefined
        ? String(transaction.categoryId)
        : transaction.category !== undefined
        ? String(transaction.category)
        : defaultCategoryId) ?? "",
    accountId:
      transaction.accountId !== undefined
        ? String(transaction.accountId)
        : defaultAccountId,
    description: transaction.description ?? "",
    transactionDate: toLocalDateTimeInputValue(transaction.transactionDate),
  };
}

export default function TransactionActions({
  transaction,
  accounts,
  categories,
}: TransactionActionsProps) {
  const { isArabic } = useLanguage();
  const router = useRouter();

  const firstAccountId = useMemo(() => {
    if (!accounts.length) return "";
    return String(accounts[0].id);
  }, [accounts]);

  const firstCategoryId = useMemo(() => {
    if (!categories.length) return "";
    const cat = categories[0];
    return cat ? String(cat.id ?? cat.name ?? "") : "";
  }, [categories]);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<"delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() =>
    createInitialFormState(transaction, firstAccountId, firstCategoryId)
  );

  useEffect(() => {
    setForm(
      createInitialFormState(transaction, firstAccountId, firstCategoryId)
    );
  }, [
    transaction.id,
    transaction.accountId,
    transaction.categoryId,
    transaction.category,
    transaction.amount,
    transaction.type,
    transaction.description,
    transaction.transactionDate,
    firstAccountId,
    firstCategoryId,
  ]);

  const toggleOpen = () => {
    setError(null);
    setOpen((prev) => {
      const next = !prev;
      if (!next) {
        setForm(
          createInitialFormState(transaction, firstAccountId, firstCategoryId)
        );
      }
      return next;
    });
  };

  const onChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  > = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value as any }));
  };

  const handleSave = async () => {
    if (!form.type) {
      setError(isArabic ? "النوع مطلوب." : "Type is required.");
      return;
    }
    if (!form.accountId) {
      setError(isArabic ? "الحساب مطلوب." : "Account is required.");
      return;
    }
    if (!form.categoryId) {
      setError(isArabic ? "الفئة مطلوبة." : "Category is required.");
      return;
    }

    const amount = parseFloat(form.amount || "0");
    if (Number.isNaN(amount)) {
      setError(isArabic ? "يجب أن يكون المبلغ رقمًا صحيحًا." : "Amount must be a valid number.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await UpdateData(`/api/transactions/${transaction.id}`, {
        type: form.type,
        amount,
        categoryId: form.categoryId,
        accountId: Number(form.accountId),
        description: form.description.trim(),
        transactionDate: toLocalYYYYMMDDTHHMMSS(form.transactionDate),
      });
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? (isArabic ? "تعذر تحديث المعاملة." : "Failed to update transaction."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(isArabic ? "هل تريد حذف هذه المعاملة؟ لا يمكن التراجع عن ذلك." : "Delete this transaction? This cannot be undone.")) {
      return;
    }

    setBusyAction("delete");
    try {
      await DeleteData(`/api/transactions/${transaction.id}`);
      router.refresh();
    } catch (err: any) {
      alert(err?.message ?? (isArabic ? "تعذر حذف المعاملة." : "Failed to delete transaction."));
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggleOpen}
          className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {open ? (isArabic ? "إغلاق" : "Close") : (isArabic ? "تعديل" : "Edit")}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={busyAction === "delete"}
          className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-rose-700 disabled:opacity-60 dark:hover:bg-rose-500"
        >
          {busyAction === "delete" ? (isArabic ? "جارٍ الحذف..." : "Deleting…") : (isArabic ? "حذف" : "Delete")}
        </button>
      </div>

      {open ? (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-700 transition-colors duration-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`transaction-type-${transaction.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                النوع
              </label>
              <select
                id={`transaction-type-${transaction.id}`}
                name="type"
                value={form.type}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              >
                <option value="INCOME">دخل</option>
                <option value="EXPENSE">مصروف</option>
                <option value="TRANSFER">تحويل</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`transaction-amount-${transaction.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                المبلغ
              </label>
              <input
                id={`transaction-amount-${transaction.id}`}
                name="amount"
                type="number"
                step="0.01"
                value={form.amount}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`transaction-category-${transaction.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                الفئة
              </label>
              <select
                id={`transaction-category-${transaction.id}`}
                name="categoryId"
                value={form.categoryId}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              >
                {categories.length === 0 ? (
                  <option value="">لا توجد فئات متاحة</option>
                ) : (
                  categories.map((category) => (
                    <option key={category.id} value={String(category.id)}>
                      {category.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`transaction-account-${transaction.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                الحساب
              </label>
              <select
                id={`transaction-account-${transaction.id}`}
                name="accountId"
                value={form.accountId}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              >
                {accounts.map((account) => (
                  <option key={account.id} value={String(account.id)}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label
                htmlFor={`transaction-date-${transaction.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                التاريخ والوقت
              </label>
              <input
                id={`transaction-date-${transaction.id}`}
                name="transactionDate"
                type="datetime-local"
                value={form.transactionDate}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label
                htmlFor={`transaction-description-${transaction.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                الوصف
              </label>
              <textarea
                id={`transaction-description-${transaction.id}`}
                name="description"
                value={form.description}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>
          </div>

          {error ? (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </p>
          ) : null}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              {saving ? "جارٍ الحفظ..." : "حفظ التغييرات"}
            </button>
            <button
              type="button"
              onClick={toggleOpen}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
