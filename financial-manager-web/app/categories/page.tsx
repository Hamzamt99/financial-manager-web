import { Widget } from "@/components/ui/Widget";
import { categories } from "@/data/staticData";

export default function CategoriesPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
        <p className="text-sm text-slate-500">
          Maintain the list of categories that will be synchronized with the backend service.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title="Existing Categories">
          <ul className="flex flex-col gap-3 text-sm">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center justify-between">
                <p className="font-medium text-slate-800">{category.name}</p>
                <span
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                    category.type === "income"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {category.type}
                </span>
              </li>
            ))}
          </ul>
        </Widget>

        <Widget title="Add Category">
          <form className="flex flex-col gap-4 text-sm" noValidate>
            <div className="flex flex-col gap-1">
              <label htmlFor="category-name" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Category Name
              </label>
              <input
                id="category-name"
                name="name"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                placeholder="e.g. Subscriptions"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="category-type" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Category Type
              </label>
              <select
                id="category-type"
                name="type"
                className="rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                defaultValue=""
              >
                <option value="" disabled>
                  Select type
                </option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Save Category
            </button>
          </form>
        </Widget>
      </div>
    </div>
  );
}
