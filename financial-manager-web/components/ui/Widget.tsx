import type { ReactNode } from "react";

type WidgetProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export function Widget({ title, action, children }: WidgetProps) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {action ? <div className="flex items-center gap-2 text-sm">{action}</div> : null}
      </div>
      <div className="text-sm text-slate-600">{children}</div>
    </section>
  );
}
