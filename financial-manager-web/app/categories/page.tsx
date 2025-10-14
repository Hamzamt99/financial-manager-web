import { Widget } from "@/components/ui/Widget";
import { CategoryPage } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";

import {
  categoriesPage as fallbackCategories,
} from "@/data/staticData";
import AddCategoryForm from "@/components/AddCategoryForm";

export default async function CategoriesPage() {

  const categoriesData = await fetchWithFallback<CategoryPage>(
          "/api/transactions",
          fallbackCategories
      );
    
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
            {categoriesData.content.map((category) => (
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
          <AddCategoryForm />
        </Widget>
      </div>
    </div>
  );
}
