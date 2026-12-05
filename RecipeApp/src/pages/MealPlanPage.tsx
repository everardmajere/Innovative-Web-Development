/**
 * 2-Week Meal Plan Page (`src/pages/MealPlanPage.tsx` — Route: `/plan`):
 * Displays the 2-week meal scheduling summary header and renders `WeeklyMealGrid`
 * so users can schedule saved recipes across Week 1 & Week 2 and rate cooked meals.
 */
import { WeeklyMealGrid } from "../components/WeeklyMealGrid";
import { useMealPlanner } from "../context/MealPlannerContext";


export function MealPlanPage() {
    const {mealPlan, recipes } = useMealPlanner();
    const savedCount = recipes.filter((r) => r.isSaved).length;

    return (
        <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
            <h1 className="text-2xl font-bold text-slate-100">Weekly Meal Plan</h1>
            <p className="mt-2 text-sm text-slate-400">
                  {mealPlan.length} meals scheduled across 2 weeks • {savedCount} saved recipes in Recipe Book.
            </p>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
            {mealPlan.length} meals scheduled
            </span>
            </header>

            <WeeklyMealGrid />
        </section>
    )
}