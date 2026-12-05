/**
 * Smart Shopping List Page (`src/pages/ShoppingListPage.tsx` — Route: `/shopping`):
 * Shows the remaining unchecked grocery count and renders the interactive
 * `ShoppingListTable` CRUD view combining recipe-synced and manual items.
 */
import { ShoppingListTable } from "../components/ShoppingListTable";
import { useMealPlanner } from "../context/MealPlannerContext";

export function ShoppingListPage() {
    const { shoppingList } = useMealPlanner();
    const remainingCount = shoppingList.filter((item) => !item.isChecked).length;

return (
    <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            Smart Shopping List
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Auto-merged ingredients from your weekly plan plus manual household items.
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
          {remainingCount} remaining
        </span>
      </header>

      <ShoppingListTable />
    </section>
  );
}