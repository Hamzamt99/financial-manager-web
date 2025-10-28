import type { ReactNode } from "react";

type AuthHighlight = {
  eyebrow?: string;
  title: string;
  description: string;
  bullets?: string[];
  footnote?: string;
};

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  highlight?: AuthHighlight;
  tip?: string;
  isArabic?: boolean;
};

export default function AuthLayout({
  title,
  subtitle,
  children,
  highlight,
  tip,
  isArabic = false,
}: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_60%)] dark:bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(129,140,248,0.15),_transparent_60%)] dark:bg-[radial-gradient(circle_at_bottom,_rgba(129,140,248,0.12),_transparent_55%)]" />
        <div className="absolute inset-0 opacity-50 mix-blend-overlay bg-[linear-gradient(135deg,rgba(148,163,184,0.08)_0%,rgba(148,163,184,0)_45%,rgba(148,163,184,0.12)_100%)] dark:opacity-25" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-16 sm:px-10 lg:px-12">
        <div className="grid w-full gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {highlight ? (
            <section className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-white/70 bg-white/75 p-10 shadow-2xl backdrop-blur-xl xl:p-12 dark:border-white/10 dark:bg-slate-900/70 lg:flex">
              <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white via-white/40 to-transparent dark:from-slate-900 dark:via-slate-900/60" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.22),transparent_60%)] dark:bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),transparent_60%)]" />
              </div>
              <div className="space-y-4 text-slate-700 dark:text-slate-200">
                {highlight.eyebrow ? (
                  <span className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400 dark:text-slate-500">
                    {highlight.eyebrow}
                  </span>
                ) : null}
                <h2 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {highlight.title}
                </h2>
                <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {highlight.description}
                </p>
              </div>
              {highlight.bullets && highlight.bullets.length ? (
                <ul className="mt-8 space-y-4 text-sm text-slate-600 dark:text-slate-300">
                  {highlight.bullets.map((bullet, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="mt-1 inline-flex h-2.5 w-2.5 flex-none rounded-full bg-sky-500/90 shadow-[0_0_12px_rgba(14,165,233,0.45)] dark:bg-sky-400/80" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {highlight.footnote ? (
                <p className="mt-8 text-xs uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">
                  {highlight.footnote}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/95 p-8 shadow-xl backdrop-blur-sm sm:p-10 lg:p-12 dark:border-slate-800 dark:bg-slate-900/95">
            <div className="pointer-events-none absolute inset-x-6 top-0 h-40 rounded-b-[4rem] bg-gradient-to-br from-sky-400/25 via-sky-200/15 to-transparent blur-3xl dark:from-sky-500/18 dark:via-slate-800/35" />
            <div className="relative">
              <div
                className={`mb-8 space-y-3 text-center ${
                  isArabic ? "lg:text-right" : "lg:text-left"
                }`}
              >
                <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {title}
                </h1>
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              </div>
              {children}
            </div>
            {tip ? (
              <div className="relative mt-10 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                {tip}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
