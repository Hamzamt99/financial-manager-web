import type { ReactNode } from "react";

type WidgetProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export function Widget({ title, action, children }: WidgetProps) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-[var(--widget-bg)] dark:shadow-none">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        {action ? (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            {action}
          </div>
        ) : null}
      </div>
      <div className="text-sm text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}
