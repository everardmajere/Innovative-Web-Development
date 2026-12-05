/**
 * Reusable Recipe Card (`src/components/RecipeCard.tsx`):
 * Displays nutrition stats, tags, collapsible ingredients/steps, and action controls.
 * Supports optional `onRegenerate` (for AI Generator tweaks) and `onRemove` callbacks
 * so the same component works on both the Generator scratchpad and Recipe Book pages.
 */
import { useState, type SubmitEvent } from "react";
import type { Recipe } from "../types/mealPlanner";

interface RecipeCardProps {
    recipe: Recipe;
    isRegenerating?: boolean;
    onToggleSave: (recipeid: string) => void;
    onRegenerate?: (recipe: Recipe, tweakFeedback: string) => void;
    onRemove?: (recipeId: string) => void;
    onRate: (recipe: Recipe) => void;
}

export function RecipeCard({
    recipe,
    isRegenerating = false,
    onToggleSave,
    onRegenerate,
    onRemove,
    onRate,
}: RecipeCardProps) {
    // Local UI toggles for expanding recipe details and opening the single-card tweak form
    const [showDetails, setShowDetails] = useState(false);
    const [isTweaking, setistweaking] = useState(false);
    const [tweakNote, setTweaknote] = useState('');

    /** Submits user tweak feedback to replace only this card via `onRegenerate`. */
    const handleTweakSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        onRegenerate?.(recipe, tweakNote);
        setistweaking(false);
        setTweaknote('');
    };

    return (
        <article className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/75 p-5 shadow-sm">
            <div className="space-y-3">
                {/* Header & Save Toggle */}
                <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold leading-snug text-slate-100">
                        {recipe.title}
                    </h2>
                    <button
                        type="button"
                        onClick={() => onToggleSave(recipe.id)}
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${recipe.isSaved
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                            : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                    >
                        {recipe.isSaved ? 'Saved ✓' : 'Save'}
                    </button>
                    {onRemove && (
                        <button
                            type="button"
                            onClick={() => onRemove(recipe.id)}
                            aria-label={`Remove ${recipe.title}`}
                            title="Remove recipe"
                            className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                        >
                            ✕
                        </button>
                    )}

                </div>

                <p className="text-sm leading-relaxed text-slate-400">
                    {recipe.description}
                </p>

                {/* Quick Nutrition & Timing Stats */}
                <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                    <span className="recipe-span">
                        Prep Time: {recipe.prepTimeMinutes} min | Cook Time: {recipe.cookTimeMinutes} min | Total: {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min
                    </span>
                    <span className="recipe-span">
                        {recipe.servings} servings
                    </span>
                    <span className="recipe-span">
                        {recipe.calories} kcal
                    </span>
                    <span className="recipe-span">
                        {recipe.proteinGrams}g protein
                    </span>
                </div>

                {/* Tags */}
                <div className=" flex flex-wrap gap-1.5">
                    {recipe.tags.map((tag) => (
                        <span
                            key={tag}
                            className='rounded-full bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-300'
                        >
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Expandable Ingredients & Steps */}
                <div>
                    <button
                        type="button"
                        onClick={() => setShowDetails((prev) => !prev)}
                        className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
                    >
                        {showDetails
                            ? 'Hide ingredients & steps ▲'
                            : `View ${recipe.ingredients.length} ingredients & ${recipe.steps.length} steps ▼`}
                    </button>

                    {showDetails && (
                        <div className="mt-3 space-y-3 border-t border-slate-800 pt-3 text-xs">
                            <div>
                                <h3 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-400">
                                    Ingredients
                                </h3>
                                <ul className="space-y-1 text-slate-300">
                                    {recipe.ingredients.map((ing, idx) => (
                                        <li key={`${ing.name}-${idx}`}
                                            className="flex justify-between gap-2">
                                            <span>
                                                {ing.quantity} {ing.unit} {ing.name}
                                            </span>
                                            <span className="shrink-0 text-slate-500">
                                                {ing.isPantryStaple ? 'pantry' : ing.aisle}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <h3 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-400">
                                    Steps
                                </h3>
                                <ol className="list-decimal space-y-1.5 pl-4 text-slate-300">
                                    {recipe.steps.map((step, idx) => (
                                        <li key={idx}>{step}</li>
                                    ))}
                                </ol>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* bottomActions: Tweak /Regenerate & Rate */}
            {onRegenerate &&(
            <div className="mt-4 space-y-3 border-t border-slate-800 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                        type="button"
                        disabled={isRegenerating}
                        onClick={() => setistweaking((prev) => !prev)}
                        className="form-button font-medium disabled:opacity-50"
                    >
                        {isRegenerating ? 'Regenerating...' : 'Tweak & Regenerate'}
                    </button>

                    <button
                        type="button"
                        onClick={() => onRate(recipe)}
                        className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-slate-700"
                    >
                        {recipe.rating ? `★ ${recipe.rating} • Edit` : 'Rate Meal'}
                    </button>
                </div>

                {isTweaking && (
                    <form onSubmit={handleTweakSubmit} className="space-y-2">
                        <input
                            type="text"
                            value={tweakNote}
                            onChange={(e) => setTweaknote(e.target.value)}
                            placeholder="e.g., Swap salmon for chicken, or under 15 min prep"
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setistweaking(false)}
                                className="text-xs text-slate-400 hover:text-slate-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                                Replace Card
                            </button>
                        </div>
                    </form>
                )}
            </div>
            )}
        </article>
    );
}