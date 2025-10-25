"use client";

import { useState } from "react";

type Tone = "default" | "positive" | "negative";

type MetaItem = {
  label: string;
  value: string;
  tone?: Tone;
};

type TabView = {
  id: string;
  label: string;
  heading: string;
  amount: string;
  caption?: string;
  lastUpdatedLabel?: string;
  meta?: MetaItem[];
};

type NetWorthTabsProps = {
  tabs: TabView[];
  defaultTabId?: string;
};

export default function NetWorthTabs({
  tabs,
  defaultTabId,
}: NetWorthTabsProps) {
  if (!tabs.length) {
    return null;
  }

  const firstTabId = tabs[0].id;
  const initialId =
    defaultTabId && tabs.some((tab) => tab.id === defaultTabId)
      ? defaultTabId
      : firstTabId;

  const [activeId, setActiveId] = useState(initialId);
  const activeTab =
    tabs.find((tab) => tab.id === activeId) ?? tabs.find((tab) => tab.id === firstTabId) ?? tabs[0];

  const renderTone = (tone: Tone | undefined) => {
    switch (tone) {
      case "positive":
        return "text-emerald-300";
      case "negative":
        return "text-rose-300";
      default:
        return "text-white";
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 px-6 py-8 text-white">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`rounded-full border px-4 py-1 text-xs font-semibold uppercase tracking-wide transition ${
                  isActive
                    ? "border-white bg-white text-slate-900 shadow-sm"
                    : "border-white/40 text-slate-200 hover:border-white/60 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-300">
            {activeTab.heading}
          </p>
          <p className="text-4xl font-semibold">{activeTab.amount}</p>
          {activeTab.caption ? (
            <p className="text-sm text-slate-300">{activeTab.caption}</p>
          ) : null}
          {activeTab.lastUpdatedLabel ? (
            <p className="text-xs text-slate-400">
              {activeTab.lastUpdatedLabel}
            </p>
          ) : null}
        </div>

        {activeTab.meta && activeTab.meta.length > 0 ? (
          <div className="flex flex-col gap-3 text-left sm:flex-row sm:flex-wrap sm:justify-center">
            {activeTab.meta.map((item) => (
              <div
                key={`${activeTab.id}-${item.label}`}
                className="flex min-w-[160px] flex-1 flex-col rounded-xl bg-white/10 px-4 py-3"
              >
                <span className="text-[11px] uppercase tracking-wide text-slate-300">
                  {item.label}
                </span>
                <span
                  className={`mt-1 text-lg font-semibold ${renderTone(
                    item.tone
                  )}`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
