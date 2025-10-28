"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAuthToken } from "@/lib/api";
import { useLanguage } from "@/components/lang/LanguageContext";

type QuickAction = {
  label: string;
  description: string;
  href: string;
};

export default function QuickActionsFab() {
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const { isArabic } = useLanguage();

  const actions = useMemo<QuickAction[]>(
    () => [
      {
        label: isArabic ? "إضافة حساب" : "Add account",
        description: isArabic
          ? "إنشاء سجل حساب جديد"
          : "Create a new account record",
        href: "/accounts#add-account",
      },
      {
        label: isArabic ? "إضافة قرض" : "Add loan",
        description: isArabic
          ? "تسجيل تفاصيل القرض والتنبيهات"
          : "Capture loan details and reminders",
        href: "/loans#add-loan-form",
      },
      {
        label: isArabic ? "إضافة معاملة" : "Add transaction",
        description: isArabic
          ? "تسجيل الدخل أو المصروفات أو التحويلات"
          : "Log income, expenses, or transfers",
        href: "/transactions#new-transaction-client",
      },
    ],
    [isArabic]
  );

  const hasActions = useMemo(() => actions.length > 0, [actions]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getAuthToken();
        if (!active) return;
        setIsAuthenticated(Boolean(token));
      } catch {
        if (!active) return;
        setIsAuthenticated(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current) return;
      if (containerRef.current.contains(event.target as Node)) return;
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    actions.forEach((action) => {
      const [path] = action.href.split("#");
      router.prefetch(path || action.href);
    });
  }, [router, actions]);

  if (!isAuthenticated || !hasActions) {
    return null;
  }

  const handleNavigate = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8"
    >
      {isOpen ? (
        <div
          className="w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
          role="menu"
            aria-label={isArabic ? "إجراءات سريعة" : "Quick actions"}
        >
          <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-400 dark:border-slate-800 dark:text-slate-500">
            {isArabic ? "إجراءات سريعة" : "Quick actions"}
          </div>
          <ul className="flex flex-col p-2">
            {actions.map((action) => (
              <li key={action.href}>
                <button
                  type="button"
                  onClick={() => handleNavigate(action.href)}
                  className="flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:ring-sky-500"
                  role="menuitem"
                >
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {action.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {action.description}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl transition hover:scale-105 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:ring-sky-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 dark:focus-visible:ring-offset-slate-900"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={isArabic ? "تبديل الإجراءات السريعة" : "Toggle quick actions"}
      >
        <svg
          className="h-6 w-6 transition-transform duration-200 group-hover:rotate-90"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}
