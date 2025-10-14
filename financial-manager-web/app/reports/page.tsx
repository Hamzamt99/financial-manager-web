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
        <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500">
          Monthly overview of income, expenses, and savings ready for future analytics integration.
        </p>
      </header>

      {latestReport ? (
        <Widget title={`Current Month Snapshot · ${latestReport.month}`}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs uppercase tracking-wide text-emerald-600">Income</p>
              <p className="text-lg font-semibold text-emerald-700">
                {formatter.format(latestReport.income)}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 p-4">
              <p className="text-xs uppercase tracking-wide text-rose-600">Expenses</p>
              <p className="text-lg font-semibold text-rose-700">
                {formatter.format(latestReport.expenses)}
              </p>
            </div>
            <div className="rounded-xl bg-sky-50 p-4">
              <p className="text-xs uppercase tracking-wide text-sky-600">Savings</p>
              <p className="text-lg font-semibold text-sky-700">
                {formatter.format(latestReport.savings)}
              </p>
            </div>
          </div>
        </Widget>
      ) : null}

      <Widget title="Historical Reports">
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Month</th>
                <th scope="col" className="px-4 py-3">Income</th>
                <th scope="col" className="px-4 py-3">Expenses</th>
                <th scope="col" className="px-4 py-3">Savings</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 bg-white">
              {reports.map((report) => (
                <tr key={report.id}>
                  <td className="px-4 py-3 font-medium text-slate-800">{report.month}</td>
                  <td className="px-4 py-3 text-emerald-600">{formatter.format(report.income)}</td>
                  <td className="px-4 py-3 text-rose-600">{formatter.format(report.expenses)}</td>
                  <td className="px-4 py-3 text-sky-600">{formatter.format(report.savings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Widget>
    </div>
  );
}
