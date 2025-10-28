"use client";

import Link from "next/link";
import { useLanguage } from "@/components/lang/LanguageContext";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { getAuthToken, login } from "@/lib/api";

type FormState = {
  username: string;
  password: string;
};

export default function LoginForm() {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [form, setForm] = useState<FormState>({ username: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((state) => ({ ...state, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!form.username.trim() || !form.password.trim()) {
      setError(isArabic ? "اسم المستخدم وكلمة المرور مطلوبان." : "Username and password are required.");
      return;
    }

    setLoading(true);
    try {
      await login({
        username: form.username.trim(),
        password: form.password,
      });

      const token = await getAuthToken();
      if (!token) {
        throw new Error(isArabic ? "تم تسجيل الدخول لكن لم يتم حفظ الرمز. يرجى المحاولة مرة أخرى." : "Login succeeded but token was not stored. Please try again.");
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Login failed:", err);
      setError(err instanceof Error ? err.message : (isArabic ? "تعذر تسجيل الدخول. حاول مرة أخرى." : "Unable to sign in. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-1">
        <label
          htmlFor="username"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "اسم المستخدم" : "Username"}
        </label>
        <input
          id="username"
          name="username"
          value={form.username}
          onChange={onChange}
          autoComplete="username"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "مثال: ahmad" : "e.g. johndoe"}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="password"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "كلمة المرور" : "Password"}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
          autoComplete="current-password"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder="••••••••"
          required
        />
      </div>

      {error ? <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        {loading ? (isArabic ? "جارٍ تسجيل الدخول..." : "Signing in…") : (isArabic ? "تسجيل الدخول" : "Sign in")}
      </button>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        {isArabic ? "لا تملك حسابًا؟" : "Don't have an account?"}{" "}
        <Link
          href="/register"
          className="font-medium text-slate-900 hover:underline dark:text-slate-100"
        >
          {isArabic ? "إنشاء حساب" : "Register"}
        </Link>
      </p>
    </form>
  );
}
