import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/theme/ThemeContext";
import QuickActionsFab from "@/components/layout/QuickActionsFab";
import { LanguageProvider } from "@/components/lang/LanguageContext";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, isLanguage } from "@/lib/language";
import { cookies } from "next/headers";
import React from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Financial Manager",
  description: "Static prototype for the Financial Manager dashboard",
};

const THEME_SCRIPT = `
(function () {
  try {
    const storageKey = "fm-theme";
    const root = document.documentElement;
    const applyTheme = (theme) => {
      root.dataset.theme = theme;
      if (theme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };
    const stored = localStorage.getItem(storageKey);
    if (stored === "light" || stored === "dark") {
      applyTheme(stored);
    } else {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "dark" : "light");
    }
  } catch (error) {
    console.warn("Theme script failed:", error);
  }
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <html lang={language} dir={dir} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} antialiased bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100`}
      >
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <LanguageProvider initialLanguage={language}>
          <ThemeProvider>
            <div className="flex min-h-screen flex-col transition-colors duration-300">
              <Header />
              <main className="flex-1">
                <div className="mx-auto max-w-7xl px-6 py-8 sm:py-10">
                  {children}
                </div>
              </main>
              <Footer />
              <QuickActionsFab />
            </div>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
