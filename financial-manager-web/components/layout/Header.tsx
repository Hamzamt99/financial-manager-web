"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getAuthToken, logout } from "@/lib/api";
import ThemeToggle from "@/components/theme/ThemeToggle";
import LanguageToggle from "@/components/lang/LanguageToggle";
import { useLanguage } from "@/components/lang/LanguageContext";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { isArabic } = useLanguage();

  const navItems = useMemo(
    () => [
      { href: "/", label: isArabic ? "لوحة التحكم" : "Dashboard" },
      { href: "/accounts", label: isArabic ? "الحسابات" : "Accounts" },
      { href: "/transactions", label: isArabic ? "المعاملات" : "Transactions" },
      { href: "/categories", label: isArabic ? "الفئات" : "Categories" },
      { href: "/loans", label: isArabic ? "القروض" : "Loans" },
    ],
    [isArabic]
  );

  useEffect(() => {
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isMenuOpen]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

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
    if (!isAuthenticated) {
      setShowLogoutConfirm(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleMenu = () => setIsMenuOpen((open) => !open);
  const closeMenu = () => setIsMenuOpen(false);
  const openLogoutConfirm = () => {
    if (!isAuthenticated) {
      closeMenu();
      return;
    }
    setShowLogoutConfirm(true);
    setLogoutError(null);
    closeMenu();
  };
  const closeLogoutConfirm = () => {
    if (isLoggingOut) return;
    setShowLogoutConfirm(false);
    setLogoutError(null);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      setShowLogoutConfirm(false);
      setIsAuthenticated(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError(
        isArabic ? "تعذر تسجيل الخروج. حاول مرة أخرى." : "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-lg font-semibold text-slate-900 transition-colors duration-200 dark:text-slate-100"
          onClick={closeMenu}
        >
          {isArabic ? "مدير المالية" : "Financial Manager"}
        </Link>
        <div className="hidden items-center gap-3 md:flex">
          <nav className="flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3 py-1 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white ${
                    isActive
                      ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                      : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <LanguageToggle />
          <ThemeToggle />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={openLogoutConfirm}
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-rose-500 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
            >
              {isArabic ? "تسجيل الخروج" : "Log out"}
            </button>
          ) : null}
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800 md:hidden"
          onClick={toggleMenu}
          aria-label={
            isMenuOpen
              ? isArabic ? "إغلاق قائمة التنقل" : "Close navigation menu"
              : isArabic ? "فتح قائمة التنقل" : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
        >
          <span className="sr-only">{isArabic ? "القائمة" : "Menu"}</span>
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
            <g
              className={`origin-center transition-transform duration-150 ${
                isMenuOpen ? "scale-0" : "scale-100"
              }`}
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
            <g
              className={`origin-center transition-transform duration-150 ${
                isMenuOpen ? "scale-100" : "scale-0"
              }`}
            >
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </button>
      </div>

      {portalTarget && createPortal(
        <div className="md:hidden">
          <div
            className={`fixed inset-0 z-50 bg-slate-900/45 transition-opacity duration-200 ${
              isMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
            }`}
            onClick={closeMenu}
          />
          <aside
            className={`fixed inset-y-0 right-0 z-60 flex w-72 max-w-[80vw] flex-col border-l border-slate-200 bg-white shadow-xl transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 ${
              isMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
            aria-hidden={!isMenuOpen}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isArabic ? "القائمة" : "Menu"}
              </p>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
                onClick={closeMenu}
                aria-label={isArabic ? "إغلاق القائمة" : "Close menu"}
              >
                <span className="sr-only">{isArabic ? "إغلاق القائمة" : "Close menu"}</span>
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-6">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                        : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
                    }`}
                    onClick={closeMenu}
                  >
                    {item.label}
                    {isActive ? (
                      <span className="text-[10px] uppercase tracking-wide">
                        {isArabic ? "نشط" : "Active"}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <LanguageToggle />
                <ThemeToggle />
              </div>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={openLogoutConfirm}
                  className="flex w-full items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  {isArabic ? "تسجيل الخروج" : "Log out"}
                </button>
              ) : null}
              <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                {isArabic
                  ? "ستدعم واجهات برمجة التطبيقات المستقبلية هذه الشاشات."
                  : "Future backend endpoints will power these views."}
              </p>
            </div>
          </aside>
        </div>,
        portalTarget
      )}
      {portalTarget && showLogoutConfirm && isAuthenticated
        ? createPortal(
            <div
              className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 px-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-dialog-title"
              onClick={closeLogoutConfirm}
            >
              <div
                className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-colors duration-200 dark:border-slate-700 dark:bg-slate-900"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="space-y-2">
                  <h2
                    id="logout-dialog-title"
                    className="text-lg font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {isArabic ? "هل تريد تسجيل الخروج؟" : "Sign out?"}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {isArabic
                      ? "ستحتاج إلى تسجيل الدخول مرة أخرى لإدارة أمورك المالية. هل أنت متأكد من رغبتك في تسجيل الخروج؟"
                      : "You'll need to sign in again to manage your finances. Are you sure you want to log out?"}
                  </p>
                  {logoutError ? (
                    <p className="text-sm text-rose-500 dark:text-rose-300">{logoutError}</p>
                  ) : null}
                </div>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeLogoutConfirm}
                    className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
                    disabled={isLoggingOut}
                  >
                    {isArabic ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmLogout}
                    className="inline-flex items-center justify-center rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500 dark:hover:bg-rose-400 disabled:opacity-70"
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut
                      ? isArabic ? "جاري تسجيل الخروج..." : "Signing out…"
                      : isArabic ? "تسجيل الخروج" : "Log out"}
                  </button>
                </div>
              </div>
            </div>,
            portalTarget
          )
        : null}
    </header>
  );
}
