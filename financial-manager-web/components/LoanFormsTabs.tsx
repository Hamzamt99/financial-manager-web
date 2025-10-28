"use client";

import { useState } from "react";
import { useLanguage } from "@/components/lang/LanguageContext";
import type { Account, LoanDto } from "@/data/staticData";
import AddLoanForm from "@/components/AddLoanForm";
import PayLoanInstallmentForm from "@/components/PayLoanInstallmentForm";

type Props = {
  accounts: Account[];
  loans: LoanDto[];
};

type TabKey = "add" | "pay";

export default function LoanFormsTabs({ accounts, loans }: Props) {
  const { isArabic } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabKey>("add");

  const tabs: { key: TabKey; label: string }[] = [
    { key: "add", label: isArabic ? "إضافة قرض" : "Add Loan" },
    { key: "pay", label: isArabic ? "سداد قسط" : "Pay Installment" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex rounded-full border border-slate-200 bg-slate-100/60 p-1 text-sm dark:border-slate-700 dark:bg-slate-900/40">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 rounded-full px-3 py-1.5 font-semibold transition ${
                isActive
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div>
        {activeTab === "add" ? (
          <AddLoanForm accounts={accounts} />
        ) : (
          <PayLoanInstallmentForm accounts={accounts} loans={loans} />
        )}
      </div>
    </div>
  );
}
