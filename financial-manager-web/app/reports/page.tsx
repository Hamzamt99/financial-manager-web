import { Widget } from "@/components/ui/Widget";
import { monthlyReports as fallbackReportsArray } from "@/data/staticData";
import type { MonthlyReport, MonthlyReportPage } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  monthlyReportsPage as fallbackReports,
} from "@/data/staticData";

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default async function ReportsPage() {
  const reportsData = await fetchWithFallback<MonthlyReportPage>(
    "/api/reports/monthly?start=2025-01&end=2025-12",
     fallbackReports
  );

  const reports = reportsData?.reports && reportsData.reports.length > 0
    ? reportsData.reports
    : fallbackReportsArray;

  const latestReport: MonthlyReport | undefined = reports.length > 0 ? reports[reports.length - 1] : undefined;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Reports
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monthly overview of income, expenses, and savings ready for future analytics integration.
        </p>
      </header>

      {latestReport ? (
        <Widget title={`Current Month Snapshot · ${latestReport.month}`}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/20">
              <p className="text-xs uppercase tracking-wide text-emerald-600 dark:text-emerald-200">
                Income
              </p>
              <p className="text-lg font-semibold text-emerald-700 dark:text-emerald-300">
                {formatter.format(latestReport.income)}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-500/20">
              <p className="text-xs uppercase tracking-wide text-rose-600 dark:text-rose-200">
                Expenses
              </p>
              <p className="text-lg font-semibold text-rose-700 dark:text-rose-300">
                {formatter.format(latestReport.expenses)}
              </p>
            </div>
            <div className="rounded-xl bg-sky-50 p-4 dark:bg-sky-500/20">
              <p className="text-xs uppercase tracking-wide text-sky-600 dark:text-sky-200">
                Savings
              </p>
              <p className="text-lg font-semibold text-sky-700 dark:text-sky-300">
                {formatter.format(latestReport.savings)}
              </p>
            </div>
          </div>
        </Widget>
      ) : null}

      <Widget title="Historical Reports">
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
            <thead className="bg-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <tr>
                <th scope="col" className="px-4 py-3">Month</th>
                <th scope="col" className="px-4 py-3">Income</th>
                <th scope="col" className="px-4 py-3">Expenses</th>
                <th scope="col" className="px-4 py-3">Savings</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
              {reports.map((report) => (
                <tr key={report.id}>
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{report.month}</td>
                  <td className="px-4 py-3 text-emerald-600 dark:text-emerald-300">{formatter.format(report.income)}</td>
                  <td className="px-4 py-3 text-rose-600 dark:text-rose-300">{formatter.format(report.expenses)}</td>
                  <td className="px-4 py-3 text-sky-600 dark:text-sky-300">{formatter.format(report.savings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Widget>
    </div>
  );
}
