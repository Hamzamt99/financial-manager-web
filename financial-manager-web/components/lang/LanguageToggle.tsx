"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/lang/LanguageContext";

export default function LanguageToggle() {
  const router = useRouter();
  const { language, isArabic, toggleLanguage } = useLanguage();

  const label = useMemo(
    () => (isArabic ? "AR" : "EN"),
    [isArabic]
  );

  const tooltip = isArabic ? "التبديل إلى الإنجليزية" : "Switch to Arabic";

  const handleClick = () => {
    const next = language === "ar" ? "en" : "ar";
    toggleLanguage();
    // refresh server components to pick up new language cookie
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex h-9 items-center justify-center rounded-full border border-slate-200 px-3 text-xs font-semibold uppercase tracking-wide text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
      aria-label={tooltip}
      title={tooltip}
    >
      {label}
    </button>
  );
}
