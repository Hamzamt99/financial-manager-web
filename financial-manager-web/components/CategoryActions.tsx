"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteData, UpdateData } from "@/lib/api";
import { useLanguage } from "@/components/lang/LanguageContext";

type CategoryDto = {
  id: string | number;
  name?: string;
  type?: "income" | "expense";
};

type FormState = {
  name: string;
  type: "INCOME" | "EXPENSE";
};

function createInitialFormState(category: CategoryDto): FormState {
  return {
    name: category.name ?? "",
    type:
      typeof category.type === "string" &&
      category.type.toUpperCase() === "INCOME"
        ? "INCOME"
        : "EXPENSE",
  };
}

type BusyAction = "delete" | null;

type CategoryActionsProps = {
  category: CategoryDto;
};

export default function CategoryActions({ category }: CategoryActionsProps) {
  const { isArabic } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() =>
    createInitialFormState(category)
  );

  useEffect(() => {
    setForm(createInitialFormState(category));
  }, [category.id, category.name, category.type]);

  const toggleOpen = () => {
    setError(null);
    setOpen((prev) => {
      const next = !prev;
      if (!next) {
        setForm(createInitialFormState(category));
      }
      return next;
    });
  };

  const onChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement
  > = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value as FormState[keyof FormState] }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError(isArabic ? "اسم الفئة مطلوب." : "Category name is required.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await UpdateData(`/api/categories/${category.id}`, {
        name: form.name.trim(),
        type: form.type,
      });
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? (isArabic ? "تعذر تحديث الفئة." : "Failed to update category."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(isArabic ? `هل تريد حذف الفئة "${form.name || category.name}"؟` : `Delete the category "${form.name || category.name}"?`)) {
      return;
    }

    setBusyAction("delete");
    try {
      await DeleteData(`/api/categories/${category.id}`);
      router.refresh();
    } catch (err: any) {
      alert(err?.message ?? (isArabic ? "تعذر حذف الفئة." : "Failed to delete category."));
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
                htmlFor={`category-name-${category.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {isArabic ? "اسم الفئة" : "Category Name"}
              </label>
              <input
                id={`category-name-${category.id}`}
                name="name"
                value={form.name}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`category-type-${category.id}`}
                className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {isArabic ? "النوع" : "Type"}
              </label>
              <select
                id={`category-type-${category.id}`}
                name="type"
                value={form.type}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              >
                <option value="INCOME">{isArabic ? "دخل" : "Income"}</option>
                <option value="EXPENSE">{isArabic ? "مصروف" : "Expense"}</option>
              </select>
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
              إلغاء
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
