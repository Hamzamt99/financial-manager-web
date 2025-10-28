"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DeleteData, UpdateData } from "@/lib/api";
import { useLanguage } from "@/components/lang/LanguageContext";

type LoanDto = {
  id: string | number;
  personName: string;
  loanType: string;
  principalAmount: number;
  loanDate: string;
  dueDate?: string | null;
  status?: string | null;
  accountId: number;
  accountName?: string | null;
};

type Props = {
  loan: LoanDto;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toLocalYYYYMMDDTHHMMSS(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  if (isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function LoanActions({ loan }: Props) {
  const { isArabic } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<"paid" | "delete" | null>(null);

  const [form, setForm] = useState({
    personName: loan.personName ?? "",
    loanType: loan.loanType ?? "",
    principalAmount: String(loan.principalAmount ?? 0),
    loanDate: loan.loanDate ? toLocalYYYYMMDDTHHMMSS(loan.loanDate) : "",
    dueDate: loan.dueDate ? toLocalYYYYMMDDTHHMMSS(loan.dueDate) : "",
    status: loan.status ?? "",
  });

  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  async function doPutUpdate() {
    setSaving(true);
    try {
      const body = {
        personName: form.personName.trim(),
        loanType: form.loanType,
        principalAmount: parseFloat(form.principalAmount || "0"),
        loanDate: form.loanDate || null,
        dueDate: form.dueDate || null,
        status: form.status || null,
        accountId: loan.accountId,  
      };
      await UpdateData(`/api/loans/${loan.id}`, body);
      setOpen(false);
      router.refresh();
    } catch (e: any) {
      alert(e?.message ?? (isArabic ? "تعذر تحديث القرض." : "Failed to update loan."));
    } finally {
      setSaving(false);
    }
  }

  async function doMarkPaid() {
    if (!confirm(isArabic ? "هل تريد وضع علامة تم السداد على هذا القرض؟" : "Mark this loan as paid?")) return;
    setBusyAction("paid");
    try {
      await UpdateData(`/api/loans/${loan.id}/paid`, undefined, {
        method: "PATCH",
      });
      router.refresh();
    } catch (e: any) {
      alert(e?.message ?? (isArabic ? "تعذر وضع علامة تم السداد." : "Failed to mark as paid."));
    } finally {
      setBusyAction(null);
    }
  }

  async function doDelete() {
    if (!confirm(isArabic ? "هل تريد حذف هذا القرض؟ لا يمكن التراجع عن ذلك." : "Delete this loan? This cannot be undone.")) return;
    setBusyAction("delete");
    try {
      await DeleteData(`/api/loans/${loan.id}`);
      router.refresh();
    } catch (e: any) {
      alert(e?.message ?? (isArabic ? "تعذر الحذف." : "Failed to delete."));
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {/* Edit */}
      <button
        type="button"
        onClick={() => setOpen((x) => !x)}
        className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
      >
        {open ? (isArabic ? "إغلاق" : "Close") : (isArabic ? "تعديل" : "Edit")}
      </button>

      {/* Mark as Paid */}
      <button
        type="button"
        onClick={doMarkPaid}
        disabled={busyAction === "paid"}
        className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 dark:hover:bg-emerald-500"
      >
        {busyAction === "paid" ? (isArabic ? "جارٍ التحديث..." : "Marking…") : (isArabic ? "وضع علامة تم السداد" : "Mark as Paid")}
      </button>

      {/* Delete */}
      <button
        type="button"
        onClick={doDelete}
        disabled={busyAction === "delete"}
        className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 dark:hover:bg-rose-500"
      >
        {busyAction === "delete" ? (isArabic ? "جارٍ الحذف..." : "Deleting…") : (isArabic ? "حذف" : "Delete")}
      </button>

      {/* Inline Edit Panel */}
      {open && (
        <div className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 transition-colors duration-200 dark:border-slate-700 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{isArabic ? "اسم الشخص" : "Person Name"}</label>
              <input
                name="personName"
                value={form.personName}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{isArabic ? "نوع القرض" : "Loan Type"}</label>
              <select
                name="loanType"
                value={form.loanType}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              >
                <option value="GIVEN">{isArabic ? "ممنوح" : "GIVEN"}</option>
                <option value="RECEIVED">{isArabic ? "مستلم" : "RECEIVED"}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{isArabic ? "المبلغ الأساسي" : "Principal"}</label>
              <input
                name="principalAmount"
                type="number"
                step="0.01"
                value={form.principalAmount}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{isArabic ? "تاريخ القرض" : "Loan Date"}</label>
              <input
                name="loanDate"
                type="datetime-local"
                value={form.loanDate}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{isArabic ? "تاريخ الاستحقاق" : "Due Date"}</label>
              <input
                name="dueDate"
                type="datetime-local"
                value={form.dueDate}
                onChange={onChange}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{isArabic ? "الحالة (اختياري)" : "Status (optional)"}</label>
              <input
                name="status"
                value={form.status}
                onChange={onChange}
                placeholder={isArabic ? "مثال: نشط / مغلق" : "e.g. ACTIVE / CLOSED"}
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:focus:border-slate-500 dark:focus:ring-slate-700"
              />
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={doPutUpdate}
              disabled={saving}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              {saving ? (isArabic ? "جارٍ الحفظ..." : "Saving…") : (isArabic ? "حفظ التغييرات" : "Save Changes")}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
            >
              {isArabic ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
