/**
 * AI Recipe Generator Page (`src/pages/GeneratorPage.tsx` — Route: `/generate`):
 * Acts as an interactive scratchpad for generating batches of 3 structured recipes,
 * tweaking individual cards, dismissing/clearing unsaved drafts, saving favorites to
 * the Recipe Book, and rating recipes for closed-loop AI memory.
 */
import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router-dom';
import { RatingModal } from "../components/RatingModal";
import { RecipeCard } from "../components/RecipeCard";
import { useMealPlanner } from "../context/MealPlannerContext";
import { generateRecipes, regenerateSingleRecipe } from "../services/geminiService";
import type { Recipe } from "../types/mealPlanner";


export function GeneratorPage() {
    const { profile,
        recipes,
        geminiApiKey,
        selectedModel,
        addRecipes,
        removeRecipe,
        replaceRecipe,
        toggleSaveRecipe,
        clearUnsavedRecipes,
    } = useMealPlanner();

    const [customPrompt, setCustomPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [modelNotice, setModelNotice] = useState('');
    const [ratingTargetId, setRatingTargetid] = useState<string | null>(null);

    // Always pull the latest recipe object so modal ratings stay fresh
    const ratingTarget = recipes.find((r) => r.id === ratingTargetId) ?? null;
    // Scratchpad shows only unsaved drafts; saving moves a card to Recipe Book (/recipes)
    const unsavedRecipes = recipes.filter((r) => !r.isSaved);
    const savedCount = recipes.length - unsavedRecipes.length;

    /** Calls geminiService (or Demo fallback) to generate 3 recipes matching the user's profile. */
    const handleGenerate = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage('');
        setIsGenerating(true);

        try {
            const { recipes: generated, usedDemoMode } = await generateRecipes({
                profile,
                existingRecipes: recipes,
                apiKey: geminiApiKey,
                model: selectedModel,
                count: 3,
                customPrompt,
            });
            addRecipes(generated);
            setModelNotice(
                usedDemoMode
                    ? 'Generated 3 Demo recipes (add a Gemini key in Dietary Profile for live AI).'
                    : `Generated 3 fresh recipes via ${selectedModel}.`
            );
            setCustomPrompt('');
        } catch (err) {
            setErrorMessage(
                err instanceof Error ? err.message : 'Failed to generate recipes.'
            );
        } finally {
            setIsGenerating(false);
        }
    };

    /** Regenerates and replaces only one rejected card using the user's tweak note. */
    const handleRegenerateSingle = async (
        rejectedRecipe: Recipe,
        tweakFeedback: string
    ) => {
        setErrorMessage('');
        setRegeneratingId(rejectedRecipe.id);

        try {
            const { recipe: replacement, usedDemoMode } =
                await regenerateSingleRecipe({
                    rejectedRecipe,
                    tweakFeedback,
                    profile,
                    existingRecipes: recipes,
                    apiKey: geminiApiKey,
                    model: selectedModel,
                });
            replaceRecipe(rejectedRecipe.id, replacement);
            setModelNotice(
                usedDemoMode
                    ? `Replaced "${rejectedRecipe.title}" in Demo Mode.`
                    : `Replaced "${rejectedRecipe.title}" using Gemini.`
            );
        } catch (err) {
            setErrorMessage(
                err instanceof Error ? err.message : 'Failed to regenerate recipe.'
            );
        } finally {
            setRegeneratingId(null);
        }
    };

    return (
        <section className="rounded-2xl space-y-6 border border-slate-800 bg-slate-900 p-6 shadow-sm">
            <header className='flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4'>
                <div>
                    <h1 className="text-2xl font-bold text-slate-100">
                        AI Recipe Generator
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Tailored to {profile.servingsPerMeal} servings • Restrictions:{' '}
                        {profile.restrictions.join(', ') || 'None'}
                    </p>
                </div>
                <Link
                    to="/profile"
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${geminiApiKey.trim()
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25'
                        : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-500/25'
                        }`}
                >
                    {geminiApiKey.trim()
                        ? 'Live Gemini Mode • Settings'
                        : 'Demo Fallback Mode • Add Key'}
                </Link>
            </header>

            {/* Generation Prompt Form */}
            <form
                onSubmit={handleGenerate}
                className='flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:flex-row'
            >
                <input
                    type='text'
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder='Optional focus (e.g, high-fiber 20-min dinners, cozy soup, snack ideas)...'
                    className='flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500'
                />
                <button
                    type='submit'
                    disabled={isGenerating}
                    className='rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 transition-colors'
                >
                    {isGenerating ? 'Generating...' : 'Generate 3 Recipes'}
                </button>
            </form>

            {modelNotice && (
                <p className='rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300'>
                    {modelNotice}
                </p>
            )}

            {errorMessage && (
                <p className=' rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300'>
                    {errorMessage}
                </p>
            )}
            {/* Scratchpad Summary & Clear Unsaved Action */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-400">
                    Showing <span className="font-semibold text-slate-200">{unsavedRecipes.length}</span> unsaved draft{unsavedRecipes.length === 1 ? '' : 's'} •{' '}
                    <Link to="/recipes" className="text-emerald-400 hover:text-emerald-300">
                        View {savedCount} saved in Recipe Book →
                    </Link>
                </p>
                {unsavedRecipes.length > 0 && (
                    <button
                        type="button"
                        onClick={clearUnsavedRecipes}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-slate-700"
                    >
                        Clear Unsaved
                    </button>
                )}
            </div>
            {/* Recipe Card grid */}
            {unsavedRecipes.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
                    No unsaved recipe drafts right now. Click{' '}
                    <span className="font-semibold text-slate-200">Generate 3 Recipes</span>{' '}
                    above or browse your saved meals in{' '}
                    <Link to="/recipes" className="text-emerald-400 hover:text-emerald-300">
                        Recipe Book
                    </Link>.
                </p>
            ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {unsavedRecipes.map((recipe) => (
                        <RecipeCard
                            key={recipe.id}
                            recipe={recipe}
                            isRegenerating={regeneratingId === recipe.id}
                            onToggleSave={toggleSaveRecipe}
                            onRegenerate={handleRegenerateSingle}
                            onRemove={removeRecipe}
                            onRate={(target) => setRatingTargetid(target.id)}
                        />
                    ))}
                </div>
            )}

            {ratingTarget && (
                <RatingModal
                    recipe={ratingTarget}
                    onClose={() => setRatingTargetid(null)}
                />
            )}
        </section>
    );

}