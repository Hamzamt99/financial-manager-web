"use client";
import { useLanguage } from "@/components/lang/LanguageContext";
export function Footer() {
  const { isArabic } = useLanguage();
  return (
    <footer className="border-t border-slate-200 bg-white/80 backdrop-blur transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-4 text-xs text-slate-500 transition-colors duration-200 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} {isArabic ? "مدير المالية. جميع الحقوق محفوظة." : "Financial Manager. All rights reserved."}</p>
        <p className="text-slate-400 dark:text-slate-500">
          {isArabic ? "ستدعم واجهات برمجة التطبيقات المستقبلية هذه الشاشات." : "Future backend endpoints will power these views."}
        </p>
      </div>
    </footer>
  );
}
