"use client";

import Link from "next/link";
import { useLanguage } from "@/components/lang/LanguageContext";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { getAuthToken, register } from "@/lib/api";

type FormState = {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
};

export default function RegisterForm() {
  const router = useRouter();
  const { isArabic } = useLanguage();
  const [form, setForm] = useState<FormState>({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((state) => ({ ...state, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.username.trim() || !form.email.trim() || !form.password.trim()) {
      setError(isArabic ? "اسم المستخدم والبريد الإلكتروني وكلمة المرور مطلوبة." : "Username, email, and password are required.");
      return;
    }

    setLoading(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      });

      const token = await getAuthToken();
      if (token) {
        router.push("/");
      } else {
        setSuccess(isArabic ? "تم إنشاء الحساب. يمكنك الآن تسجيل الدخول." : "Account created. You can now sign in.");
        router.push("/login");
      }
      router.refresh();
    } catch (err) {
      console.error("Registration failed:", err);
      setError(err instanceof Error ? err.message : (isArabic ? "تعذر إكمال التسجيل. حاول مرة أخرى." : "Unable to register. Please try again."));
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
          placeholder={isArabic ? "ahmad" : "johndoe"}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="email"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "البريد الإلكتروني" : "Email"}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={onChange}
          autoComplete="email"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "example@domain.com" : "john@example.com"}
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
          autoComplete="new-password"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "أنشئ كلمة مرور قوية" : "Create a strong password"}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="firstName"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "الاسم الأول" : "First Name"}
        </label>
        <input
          id="firstName"
          name="firstName"
          value={form.firstName}
          onChange={onChange}
          autoComplete="given-name"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "أحمد" : "John"}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="lastName"
          className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {isArabic ? "اسم العائلة" : "Last Name"}
        </label>
        <input
          id="lastName"
          name="lastName"
          value={form.lastName}
          onChange={onChange}
          autoComplete="family-name"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder={isArabic ? "الشمري" : "Doe"}
        />
      </div>

      {error ? (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      ) : null}
      {success ? (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">{success}</p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        {loading ? (isArabic ? "جارٍ إنشاء الحساب..." : "Creating account…") : (isArabic ? "إنشاء حساب" : "Create account")}
      </button>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        {isArabic ? "لديك حساب بالفعل؟" : "Already registered?"}{" "}
        <Link
          href="/login"
          className="font-medium text-slate-900 hover:underline dark:text-slate-100"
        >
          {isArabic ? "تسجيل الدخول" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
