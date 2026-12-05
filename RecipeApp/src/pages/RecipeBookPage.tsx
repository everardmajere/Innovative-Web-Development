/**
 * Recipe Book Page (`src/pages/RecipeBookPage.tsx` — Route: `/recipes`):
 * Displays all saved recipes (`isSaved === true`) with real-time derived filtering
 * by search text (title, description, tags, ingredients), tag dropdown, max calories,
 * and minimum protein grams.
 */
import { useState } from 'react';
import { RatingModal } from '../components/RatingModal';
import { RecipeCard } from '../components/RecipeCard';
import { useMealPlanner } from '../context/MealPlannerContext';

export function RecipeBookPage() {
  const { recipes, toggleSaveRecipe, removeRecipe } = useMealPlanner();

  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [maxCalories, setMaxCalories] = useState('');
  const [minProtein, setMinProtein] = useState('');
  const [ratingTargetId, setRatingTargetId] = useState<string | null>(null);

  // Derived saved subset + dynamic tag list + live multi-criteria filter
  const savedRecipes = recipes.filter((r) => r.isSaved);
  const ratingTarget = recipes.find((r) => r.id === ratingTargetId) ?? null;

  // Collect unique tags across all saved recipes
  const allTags = Array.from(
    new Set(savedRecipes.flatMap((r) => r.tags))
  ).sort();

  const query = search.trim().toLowerCase();
  const maxCalNum = maxCalories ? Number(maxCalories) : null;
  const minProNum = minProtein ? Number(minProtein) : null;

  // Combine text search, tag, calorie ceiling, and protein floor in one pass
  const filteredRecipes = savedRecipes.filter((recipe) => {
    const matchesSearch =
      !query ||
      recipe.title.toLowerCase().includes(query) ||
      recipe.description.toLowerCase().includes(query) ||
      recipe.tags.some((t) => t.toLowerCase().includes(query)) ||
      recipe.ingredients.some((i) => i.name.toLowerCase().includes(query));

    const matchesTag =
      selectedTag === 'All' || recipe.tags.includes(selectedTag);

    const matchesCalories =
      maxCalNum === null || recipe.calories <= maxCalNum;

    const matchesProtein =
      minProNum === null || recipe.proteinGrams >= minProNum;

    return matchesSearch && matchesTag && matchesCalories && matchesProtein;
  });

  return (
    <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Recipe Book</h1>
          <p className="mt-1 text-sm text-slate-400">
            Your curated collection of saved recipes ready for your 2-week meal plan.
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
          {filteredRecipes.length} of {savedRecipes.length} saved
        </span>
      </header>

      {/* Search & Nutrition Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, ingredient, or tag..."
          className="form-input"
        />
        <select
          aria-label="Filter by tag"
          value={selectedTag}
          onChange={(e) => setSelectedTag(e.target.value)}
          className="form-input"
        >
          <option value="All">All Tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={0}
          value={maxCalories}
          onChange={(e) => setMaxCalories(e.target.value)}
          placeholder="Max calories (e.g. 550)"
          className="form-input"
        />
        <input
          type="number"
          min={0}
          value={minProtein}
          onChange={(e) => setMinProtein(e.target.value)}
          placeholder="Min protein g (e.g. 30)"
          className="form-input"
        />
      </div>

      {filteredRecipes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
          No saved recipes match your filters. Try clearing a filter or save recipes from AI Generator.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onToggleSave={toggleSaveRecipe}
              onRemove={removeRecipe}
              onRate={(target) => setRatingTargetId(target.id)}
            />
          ))}
        </div>
      )}

      {ratingTarget && (
        <RatingModal
          recipe={ratingTarget}
          onClose={() => setRatingTargetId(null)}
        />
      )}
    </section>
  );
}