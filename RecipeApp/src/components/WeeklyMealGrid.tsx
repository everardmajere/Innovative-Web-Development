/**
 * 2-Week Meal Planner Grid (`src/components/WeeklyMealGrid.tsx`):
 * Renders a tabbed 2-week (Monday-Sunday × Breakfast/Lunch/Dinner/Snack) calendar alongside
 * a Saved Rotation sidebar. Assigning or removing meals automatically syncs groceries in Context.
 */
import { useState } from 'react';
import { useMealPlanner } from '../context/MealPlannerContext';
import type { DayOfWeek, MealSlot, Recipe } from '../types/mealPlanner';
import { RatingModal } from './RatingModal';

const DAYS: DayOfWeek[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
];

const SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export function WeeklyMealGrid() {
    const {
        recipes,
        mealPlan,
        assignMeal,
        removeMeal,
        toggleSaveRecipe,
    } = useMealPlanner();

    const [ratingTarget, setRatingTarget] = useState<Recipe | null>(null);
    // Prefer saved recipes in slot dropdowns, falling back to all recipes if none are saved yet
    const savedRecipes = recipes.filter((r) => r.isSaved);
    const assignableRecipes = savedRecipes.length > 0 ? savedRecipes : recipes;
    // Active week tab (1 or 2) keeps the 14-day schedule compact while both weeks sync to groceries
    const [activeWeek, setActiveWeek] = useState<1 | 2>(1);
    const week1Count = mealPlan.filter((item) => (item.week ?? 1) === 1).length;
    const week2Count = mealPlan.filter((item) => item.week === 2).length;
    return (
        <div className='grid gap-6 lg:grid-cols-[1fr_300px]'>
            {/* 2-Week Tabbed Planner Grid */}
            <div className='space-y-4'>
                {/* Week 1 / Week 2 Tab Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div className="flex items-center gap-2">
                        {([1, 2] as const).map((week) => {
                            const count = week === 1 ? week1Count : week2Count;
                            const isActive = activeWeek === week;
                            return (
                                <button
                                    key={week}
                                    type="button"
                                    onClick={() => setActiveWeek(week)}
                                    className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${isActive
                                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                                        }`}
                                >
                                    Week {week} ({count})
                                </button>
                            );
                        })}
                    </div>
                    <span className="text-xs text-slate-400">
                        Both weeks merge into your Shopping List
                    </span>
                </div>
                {DAYS.map((day) => (
                    <div
                        key={day}
                        className='rounded-xl border border-slate-800 bg-slate-950/60 p-4'
                    >
                        <h2 className='mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-400'>
                            {day}
                        </h2>

                        <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
                            {SLOTS.map((slot) => {
                                const entry = mealPlan.find(
                                    (item) => item.day === day && item.slot === slot && (item.week ?? 1) === activeWeek
                                );
                                const assignedRecipe = entry
                                    ? recipes.find((r) => r.id === entry.recipeId)
                                    : undefined;

                                return (
                                    <div
                                        key={slot}
                                        className='flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-900 p-3'
                                    >
                                        <div className='mb-2 flex items-center justify-between'>
                                            <span className='text-xs font-medium text-slate-400'>
                                                {slot}
                                            </span>
                                            {entry && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeMeal(entry.id)}
                                                    className='text-xs text-rose-400 hover:text-rose-300'
                                                    title='Remove meal & unchecked recipe ingredients'
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>

                                        {assignedRecipe ? (
                                            <div className='space-y-2'>
                                                <p className='text-sm font-medium leading-snug text text-slate-100'>
                                                    {assignedRecipe.title}
                                                </p>
                                                <div className='flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400'>
                                                    <span>
                                                        {assignedRecipe.calories} kcal • {assignedRecipe.proteinGrams}g Protein
                                                    </span>
                                                    <button
                                                        type='button'
                                                        onClick={() => setRatingTarget(assignedRecipe)}
                                                        className="rounded bg-slate-800 px-2 py-0.5 text-amber-300 hover:bg-slate-700"
                                                    >
                                                        {assignedRecipe.rating
                                                            ? `★ ${assignedRecipe.rating}`
                                                            : 'Rate'}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <select
                                                aria-label={`Assign recipe for Week ${activeWeek} ${day} ${slot}`}
                                                value=""
                                                onChange={(e) => {
                                                    if (e.target.value) {
                                                        assignMeal(day, slot, e.target.value, activeWeek);
                                                    }
                                                }}
                                                className='w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-300 focus:border-emerald-500 focus:outline-none'
                                            >
                                                <option value=""> + Assign meal...</option>
                                                {assignableRecipes.map((recipe) => (
                                                    <option key={recipe.id} value={recipe.id}>
                                                        {recipe.title}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
            {/* Saved Rotation Library Sidebar */}
            <aside className='h-fit rounded-xl border border-slate-800 bg-slate-950/60 p-4'>
                <h2 className='text-base font-semibold text-slate-100'>
                    Saved Rotation ({savedRecipes.length})
                </h2>
                <p className='mt-1 text-xs text-slate-400'>
                    Rate meals you cooked or manage recipes available in your slot dropdowns.
                </p>

                {savedRecipes.length === 0 ? (
                    <p className='mt-4 rounded-lg border border-dashed border-slate-800 p-4 text-xs text-slate-400'>
                        No saved recipes yet. Save recipes from the AI Generator to build your rotation.
                    </p>
                ) : (
                    <ul className='mt-4 space-y-3'>
                        {savedRecipes.map((recipe) => (
                            <li
                                key={recipe.id}
                                className="rounded-lg border border-slate-800 bg-slate-900 p-3"
                            >
                                <p className='text-sm font-medium text-slate-100'>
                                    {recipe.title}
                                </p>
                                <p className='mt-1 text-xs text-slate-400'>
                                    {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min •{' '}
                                    {recipe.calories} kcal •{recipe.proteinGrams}g protein
                                </p>
                                {recipe.ratingFeedback && (
                                    <p className='mt-1.5 text-xs italic text-slate-300'>
                                        "{recipe.ratingFeedback}"
                                    </p>
                                )}
                                <div className='mt-2.5 flex items-center justify-between gap-2'>
                                    <button
                                        type="button"
                                        onClick={() => setRatingTarget(recipe)}
                                        className='rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-slate-700'>
                                        {recipe.rating ? `Edit Rating (★ ${recipe.rating})` : 'Rate Meal'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleSaveRecipe(recipe.id)}
                                        className="text-xs text-slate-400 hover:text-rose-300"
                                    >
                                        Unsave
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </aside>

            {ratingTarget && (
                <RatingModal
                    recipe={ratingTarget}
                    onClose={() => setRatingTarget(null)}
                />
            )}
        </div>
    );
}