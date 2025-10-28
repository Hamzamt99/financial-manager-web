import { cookies } from "next/headers";
import { Widget } from "@/components/ui/Widget";
import { CategoryPage } from "@/data/staticData";
import { fetchWithFallback } from "@/lib/api";
import {
  categoriesPage as fallbackCategories,
} from "@/data/staticData";
import AddCategoryForm from "@/components/AddCategoryForm";
import CategoryActions from "@/components/CategoryActions";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, type Language, isLanguage } from "@/lib/language";

export default async function CategoriesPage() {
  const cookieStore = await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language: Language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const isArabic = language === "ar";
  const translate = (english: string, arabic: string) => (isArabic ? arabic : english);

  const categoriesData = await fetchWithFallback<CategoryPage>(
    "/api/categories",
    fallbackCategories
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {translate("Categories", "الفئات")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {translate(
            "Maintain the list of categories that will be synchronized with the backend service.",
            "حافظ على قائمة الفئات التي ستتم مزامنتها مع خدمة الواجهة الخلفية."
          )}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Widget title={translate("Existing Categories", "الفئات الحالية")}>
          <ul className="flex flex-col gap-4 text-sm">
            {categoriesData.content.map((category) => (
              <li
                key={category.id}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      {category.name}
                    </p>
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                        category.type === "income"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-200"
                          : "bg-rose-100 text-rose-700 dark:bg-rose-400/20 dark:text-rose-200"
                      }`}
                    >
                      {category.type === "income"
                        ? translate("Income", "دخل")
                        : category.type === "expense"
                        ? translate("Expense", "مصروف")
                        : category.type}
                    </span>
                  </div>
                </div>
                <div className="mt-3">
                  <CategoryActions category={category} />
                </div>
              </li>
            ))}
          </ul>
        </Widget>

        <Widget title={translate("Add Category", "إضافة فئة")}>
          <AddCategoryForm />
        </Widget>
      </div>
    </div>
  );
}
