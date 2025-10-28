"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/lang/LanguageContext";
import { useEffect, useMemo, useState } from "react";
import { DeleteData, UpdateData } from "@/lib/api";

type AccountDto = {
  id: number | string;
  name?: string;
  type?: string;
  balance?: number;
  currency?: string | null;
};

type FormState = {
  name: string;
  type: string;
  balance: string;
  currency: string;
};

const ACCOUNT_TYPE_OPTIONS = [
  { value: "WALLET", label: { en: "Wallet / Cash", ar: "محفظة / نقد" } },
  { value: "SAVINGS", label: { en: "Savings", ar: "ادخار" } },
  { value: "INVESTMENT", label: { en: "Investment", ar: "استثمار" } },
  { value: "CREDIT", label: { en: "Credit", ar: "بطاقة ائتمان" } },
];

function normaliseType(original?: string) {
  if (!original) return "WALLET";
  const value = original.toUpperCase();
  if (value === "CASH") return "WALLET";
  if (value === "WALLET") return "WALLET";
  if (value === "SAVINGS" || value === "SAVING") return "SAVINGS";
  if (value === "INVESTMENT") return "INVESTMENT";
  if (value === "CREDIT" || value === "CREDIT_CARD") return "CREDIT";
  return value;
}

function createInitialFormState(account: AccountDto): FormState {
  return {
    name: account.name ?? "",
    type: normaliseType(account.type),
    balance:
      typeof account.balance === "number"
        ? account.balance.toFixed(2)
        : "0.00",
    currency: account.currency ?? "USD",
  };
}

type BusyAction = "delete" | null;

type AccountActionsProps = {
  account: AccountDto;
};

export default function AccountActions({ account }: AccountActionsProps) {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>(() =>
    createInitialFormState(account)
  );

  const typeOptions = useMemo(() => {
    const base = ACCOUNT_TYPE_OPTIONS.map((option) => ({
      value: option.value,
      label: isArabic ? option.label.ar : option.label.en,
    }));
    const exists = base.some((option) => option.value === form.type);
    if (exists || !form.type) return base;
    return [
      ...base,
      {
        value: form.type,
        label: isArabic ? `مخصص · ${form.type}` : `Custom · ${form.type}`,
      },
    ];
  }, [form.type, isArabic]);

  useEffect(() => {
    setForm(createInitialFormState(account));
  }, [account.name, account.type, account.balance, account.currency]);

  const onChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement
  > = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value }));
  };

  const toggleOpen = () => {
    setError(null);
    setOpen((prev) => {
      const next = !prev;
      if (!next) {
        setForm(createInitialFormState(account));
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError(isArabic ? "اسم الحساب مطلوب." : "Account name is required.");
      return;
    }

    const parsedBalance = parseFloat(form.balance || "0");
    const payload = {
      name: form.name.trim(),
      type: form.type,
      balance: Number.isNaN(parsedBalance) ? 0 : parsedBalance,
      currency: form.currency || "USD",
    };

    setSaving(true);
    setError(null);

    try {
      await UpdateData(`/api/accounts/${account.id}`, payload);
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? (isArabic ? "تعذر تحديث الحساب." : "Failed to update account."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(isArabic ? `هل تريد حذف الحساب "${form.name || account.name}"؟` : `Delete the account "${form.name || account.name}"?`)) {
      return;
    }

    setBusyAction("delete");
    try {
      await DeleteData(`/api/accounts/${account.id}`);
      router.refresh();
    } catch (err: any) {
      alert(err?.message ?? (isArabic ? "تعذر حذف الحساب." : "Failed to delete account."));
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
                htmlFor={`account-name-${account.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {isArabic ? "اسم الحساب" : "Account Name"}
              </label>
              <input
                id={`account-name-${account.id}`}
                name="name"
                value={form.name}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`account-type-${account.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {isArabic ? "نوع الحساب" : "Account Type"}
              </label>
              <select
                id={`account-type-${account.id}`}
                name="type"
                value={form.type}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              >
                {typeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`account-balance-${account.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {isArabic ? "الرصيد" : "Balance"}
              </label>
              <input
                id={`account-balance-${account.id}`}
                name="balance"
                type="number"
                step="0.01"
                value={form.balance}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`account-currency-${account.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {isArabic ? "العملة" : "Currency"}
              </label>
              <input
                id={`account-currency-${account.id}`}
                name="currency"
                value={form.currency}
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
              {saving ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : isArabic ? "حفظ التغييرات" : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={toggleOpen}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {isArabic ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
