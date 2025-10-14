"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AddData } from "@/lib/api";
import type { Account } from "@/data/staticData";

type Props = {
  accounts: Account[];
};

type FormState = {
  name: string;
  direction: "given" | "received" | "";
  amount: string;
  accountId: string;
  startDate: string;
  dueDate: string;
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
  const [form, setForm] = useState<FormState>({
    name: "",
    direction: "",
    amount: "0.00",
    accountId: "",
    startDate: toLocalDateTimeInputValue(new Date()),
    dueDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const token = process.env.NEXT_PUBLIC_CLIENT_TOKEN || "";

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.name.trim()) {
      setError("Loan name is required.");
      return;
    }
    if (!form.direction) {
      setError("Direction is required.");
      return;
    }

    const amount = parseFloat(form.amount || "0");
    if (Number.isNaN(amount) || amount <= 0) {
      setError("Amount must be a positive number.");
      return;
    }
    if (!form.accountId) {
      setError("Account is required.");
      return;
    }

    setLoading(true);

    // Format startDate to local YYYY-MM-DDTHH:mm:ss
    const formattedStartDate = toLocalYYYYMMDDTHHMMSS(form.startDate);

    const payload = {
      name: form.name.trim(),
      direction: form.direction,
      amount: amount,
      accountId: Number(form.accountId),
      startDate: formattedStartDate, // e.g. "2025-10-10T10:00:00"
    };

    try {
      await AddData<any>("/api/loans", payload, { token: token || undefined });
      setSuccess("Loan saved.");
      setForm({
        name: "",
        direction: "",
        amount: "0.00",
        accountId: "",
        startDate: toLocalDateTimeInputValue(new Date()),
        dueDate: "",
      });
      router.refresh();
    } catch (err: any) {
      console.error("Create loan failed:", err);
      setError(err?.message ?? "Failed to create loan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4 text-sm" noValidate onSubmit={onSubmit} id="add-loan-form">
      <div className="flex flex-col gap-1">
        <label htmlFor="loan-name" className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Loan Name
        </label>
        <input
          id="loan-name"
          name="name"
          value={form.name}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          placeholder="e.g. Home Renovation"
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="loan-direction" className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Direction
        </label>
        <select
          id="loan-direction"
          name="direction"
          value={form.direction}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          required
        >
          <option value="" disabled>
            Select direction
          </option>
          <option value="given">I gave a loan</option>
          <option value="received">I received a loan</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="loan-amount" className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Amount
        </label>
        <input
          id="loan-amount"
          name="amount"
          type="number"
          step="0.01"
          value={form.amount}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          placeholder="0.00"
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="loan-account" className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Account
        </label>
        <select
          id="loan-account"
          name="accountId"
          value={form.accountId}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          required
        >
          <option value="" disabled>
            Select account
          </option>
          {accounts.map((account) => (
            <option key={account.id} value={String(account.id)}>
              {account.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="loan-start-date" className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Start Date & Time
        </label>
        <input
          id="loan-start-date"
          name="startDate"
          type="datetime-local"
          value={form.startDate}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        />
        <p className="text-xs text-slate-400">Will be sent as <code>YYYY-MM-DDTHH:mm:ss</code> (local time).</p>
      </div>

        <div className="flex flex-col gap-1">
        <label htmlFor="loan-start-date" className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Due Date & Time
        </label>
        <input
          id="loan-due-date"
          name="dueDate"
          type="datetime-local"
          value={form.dueDate}
          onChange={onChange}
          className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        />
        <p className="text-xs text-slate-400">Will be sent as <code>YYYY-MM-DDTHH:mm:ss</code> (local time).</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
        >
          {loading ? "Saving…" : "Save Loan"}
        </button>

        {success ? <p className="text-sm text-emerald-600">{success}</p> : null}
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      </div>
    </form>
  );
}
