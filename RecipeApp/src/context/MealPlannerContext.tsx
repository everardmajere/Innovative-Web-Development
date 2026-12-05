/**
 * Global Application State (`src/context/MealPlannerContext.tsx`):
 * Manages dietary profile, recipes, 2-week meal plan, shopping list, and browser-only Gemini settings.
 * Hydrates once from localStorage (falling back to seedData.ts), persists changes via useEffect,
 * and handles smart ingredient merging plus selective cleanup when meals are removed.
 */
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import {
    INITIAL_MEAL_PLAN,
    INITIAL_PROFILE,
    INITIAL_SHOPPING_LIST,
    SEED_RECIPES,
} from '../data/seedData';
import type {
    DayOfWeek,
    DietaryProfile,
    MealPlanEntry,
    MealSlot,
    Recipe,
    ShoppingListItem,
    StoreAisle,
} from '../types/mealPlanner';

import { DEFAULT_GEMINI_MODEL } from '../services/geminiService';

// Centralized localStorage keys so every piece of state is cleanly namespaced
const STORAGE_KEYS = {
    profile: 'mealPlanner_profile',
    recipes: 'mealPlanner_recipes',
    mealPlan: 'mealPlanner_mealPlan',
    shoppingList: 'mealPlanner_shoppingList',
    apiKey: 'mealPlanner_geminiApiKey',
    model: 'mealPlanner_geminiModel',
} as const;

// Helper to read from LocalStorage once during lazy useState initialization
function loadFromStorage<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

/** Generates unique, readable client-side IDs for new recipes, meal entries, and grocery rows. */
function createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Public state values and mutation actions exposed by `useMealPlanner()`. */
interface MealPlannerContextValue {
    profile: DietaryProfile;
    recipes: Recipe[];
    mealPlan: MealPlanEntry[];
    shoppingList: ShoppingListItem[];
    geminiApiKey: string;
    selectedModel: string;
    updateProfile: (nextProfile: DietaryProfile) => void;
    setGeminiApiKey: (key: string) => void;
    setSelectedModel: (model: string) => void;
    addRecipes: (incoming: Recipe[]) => void;
    removeRecipe: (recipeId: string) => void;
    replaceRecipe: (oldId: string, replacement: Recipe) => void;
    toggleSaveRecipe: (recipeId: string) => void;
    clearUnsavedRecipes: () => void;
    rateRecipe: (recipeId: string, rating: number, feedback?: string) => void;
    assignMeal: (day: DayOfWeek, slot: MealSlot, recipeId: string, week?: 1|2) => void;
    removeMeal: (entryId: string) => void;
    addManualShoppingItem: (item: {
        name: string;
        quantity: number;
        unit: string;
        aisle: StoreAisle;
    }) => void;
    toggleShoppingItem: (itemId: string) => void;
    removeShoppingItem: (itemId: string) => void;
    clearCheckedShoppingItems: () => void;
    resetToSeedData: () => void;
}

const MealPlannerContext = createContext<MealPlannerContextValue | undefined>(undefined);

/** Wraps the app and provides shared state + localStorage persistence to all routes and components. */
export function MealPlannerProvider({ children }: { children: ReactNode }) {
    // Lazy initialization reads localStorage only once on mount so saved user edits aren't overwritten
    const [profile, setProfile] = useState<DietaryProfile>(() =>
        loadFromStorage(STORAGE_KEYS.profile, INITIAL_PROFILE));

    const [recipes, setRecipes] = useState<Recipe[]>(() =>
        loadFromStorage(STORAGE_KEYS.recipes, SEED_RECIPES));
    const [mealPlan, setMealPlan] = useState<MealPlanEntry[]>(() =>
        loadFromStorage(STORAGE_KEYS.mealPlan, INITIAL_MEAL_PLAN));
    const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>(() =>
        loadFromStorage(STORAGE_KEYS.shoppingList, INITIAL_SHOPPING_LIST));
    const [geminiApiKey, setGeminiApiKeyState] = useState<string>(() =>
        loadFromStorage(STORAGE_KEYS.apiKey, ''));
    const [selectedModel, setSelectedmodelState] = useState<string>(() => loadFromStorage(STORAGE_KEYS.model, DEFAULT_GEMINI_MODEL));

    // Persist each state slice to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    }, [profile]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(recipes));
    }, [recipes]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.mealPlan, JSON.stringify(mealPlan));
    }, [mealPlan]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.shoppingList, JSON.stringify(shoppingList));
    }, [shoppingList]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.apiKey, JSON.stringify(geminiApiKey));
    }, [geminiApiKey]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.model, JSON.stringify(selectedModel));
    }, [selectedModel]);

    /** Replaces the user's dietary restrictions, dislikes, cravings, health goals, and servings. */
    const updateProfile = (nextProfile: DietaryProfile) => {
        setProfile(nextProfile);
    };

    /** Stores the user's optional Gemini API key in browser state/localStorage only. */
    const setGeminiApiKey = (key: string) => {
        setGeminiApiKeyState(key.trim());
    };

    /** Saves the selected Gemini model ID, falling back to DEFAULT_GEMINI_MODEL if blank. */
    const setSelectedModel = (model: string) => {
        setSelectedmodelState(model.trim() || DEFAULT_GEMINI_MODEL);
    };

    /** Prepends newly generated recipes while deduplicating any matching IDs. */
    const addRecipes = (incoming: Recipe[]) => {
        setRecipes((prev) => {
            const incomingIds = new Set(incoming.map((r) => r.id));
            return [...incoming, ...prev.filter((r) => !incomingIds.has(r.id))];
        });
    };

    /** Deletes a recipe and cascades cleanup to any meal-plan slots and unchecked ingredients tied to it. */
    const removeRecipe = (recipeId: string) => {
        const affectedEntryIds = new Set(
            mealPlan.filter((e) => e.recipeId === recipeId).map((e) => e.id)
        );

        setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId));

        if (affectedEntryIds.size > 0) {
            setMealPlan((prev) =>
                prev.filter((entry) => !affectedEntryIds.has(entry.id))
            );
            setShoppingList((prev) =>
                prev.filter(
                    (item) =>
                        !(
                            item.sourceType === 'recipe' &&
                            !item.isChecked &&
                            item.linkedMealEntryId &&
                            affectedEntryIds.has(item.linkedMealEntryId)
                        )
                )
            );
        }
    };

    /** Swaps out one rejected recipe card with its regenerated replacement in place. */
    const replaceRecipe = (oldId: string, replacement: Recipe) => {
        setRecipes((prev) =>
            prev.map((recipe) => (recipe.id === oldId ? replacement : recipe))
        );
    };

    /** Toggles whether a recipe is saved in the Recipe Book / Meal Plan rotation. */
    const toggleSaveRecipe = (recipeId: string) => {
        setRecipes((prev) =>
            prev.map((recipe) =>
                recipe.id === recipeId
                    ? { ...recipe, isSaved: !recipe.isSaved }
                    : recipe)
        );
    };

    /** Clears unsaved AI drafts from the generator scratchpad while protecting scheduled meals. */
    const clearUnsavedRecipes = () => {
        const scheduledIds = new Set(mealPlan.map((entry) => entry.recipeId));
        setRecipes((prev) =>
            prev.filter((recipe) => recipe.isSaved || scheduledIds.has(recipe.id))
        );
    };

    /** Saves a 1-5 star rating and tasting note onto a recipe to inform future AI prompts. */
    const rateRecipe = (recipeId: string, rating: number, feedback?: string) => {
        setRecipes((prev) =>
            prev.map((recipe) =>
                recipe.id === recipeId
                    ? { ...recipe, rating, ratingFeedback: feedback?.trim() || undefined }
                    : recipe)
        );
    };

    /**
     * Schedules a recipe onto a (week, day, slot) cell and merges its ingredients
     * into the shopping list (summing quantities for matching unchecked name + unit).
     */
    const assignMeal = (day: DayOfWeek, slot: MealSlot, recipeId: string, week: 1 | 2 = 1) => {
        const recipe = recipes.find((r) => r.id === recipeId);
        if (!recipe) return;

        // Match day + slot + week so Week 1 and Week 2 don't overwrite each other
        const existingEntry = mealPlan.find(
            (entry) =>
                entry.day === day &&
                entry.slot === slot &&
                (entry.week ?? 1) === week
        );

        const newEntry: MealPlanEntry = {
            id: createId('plan'),
            day,
            slot,
            recipeId,
            week,
        };

        setMealPlan((prev) => [
            ...prev.filter((entry) => entry.id !== existingEntry?.id),
            newEntry,
        ]);

        setShoppingList((prev) => {
            // 1. Remove unchecked recipe-linked items from replaced meal in this slot
            const updated = existingEntry
                ? prev.filter(
                    (item) =>
                        !(
                            item.sourceType === 'recipe' &&
                            !item.isChecked &&
                            item.linkedMealEntryId === existingEntry.id
                        )
                )
                : [...prev];

            // 2. Merge each recipe ingredient into unchecked recipe items (match name + unit)
            for (const ing of recipe.ingredients) {
                const normName = ing.name.trim().toLowerCase();
                const normUnit = ing.unit.trim().toLowerCase();

                const matchIndex = updated.findIndex(
                    (item) =>
                        item.sourceType === 'recipe' &&
                        !item.isChecked &&
                        item.name.trim().toLowerCase() === normName &&
                        item.unit.trim().toLowerCase() === normUnit
                );

                if (matchIndex >= 0) {
                    const existing = updated[matchIndex];
                    updated[matchIndex] = {
                        ...existing,
                        quantity: Number((existing.quantity + ing.quantity).toFixed(2)),
                    };
                } else {
                    updated.push({
                        id: createId('shop'),
                        name: ing.name,
                        quantity: ing.quantity,
                        unit: ing.unit,
                        aisle: ing.aisle,
                        isChecked: false,
                        sourceType: 'recipe',
                        linkedMealEntryId: newEntry.id,
                    });
                }
            }
            return updated;

        });
    };

    /** Unassigns a scheduled meal and clears only its unchecked recipe-linked grocery items. */
    const removeMeal = (entryId: string) => {
        setMealPlan((prev) => prev.filter((entry) => entry.id !== entryId));

        // Only remove unchecked items linked to this meal; keep manual & already-checked items
        setShoppingList((prev) =>
            prev.filter(
                (item) =>
                    !(
                        item.sourceType === 'recipe' &&
                        !item.isChecked &&
                        item.linkedMealEntryId === entryId
                    )
            )
        );
    };

    /** Adds a manual non-meal grocery item, merging quantities if an unchecked manual match exists. */
    const addManualShoppingItem = (item: {
        name: string;
        quantity: number;
        unit: string;
        aisle: StoreAisle;
    }) => {
        const cleanName = item.name.trim();
        const normName = cleanName.toLowerCase();
        const cleanUnit = item.unit.trim();
        const normUnit = cleanUnit.toLowerCase();

        setShoppingList((prev) => {
            const matchIndex = prev.findIndex(
                (existing) =>
                    existing.sourceType === 'manual' &&
                    !existing.isChecked &&
                    existing.name.trim().toLowerCase() === normName &&
                    existing.unit.trim().toLowerCase() === normUnit
            );

            if (matchIndex >= 0) {
                const updated = [...prev];
                const existing = updated[matchIndex];
                updated[matchIndex] = {
                    ...existing,
                    quantity: Number((existing.quantity + item.quantity).toFixed(2)),
                };
                return updated;
            }

            const newItem: ShoppingListItem = {
                id: createId('manual'),
                name: item.name.trim(),
                quantity: item.quantity,
                unit: item.unit.trim(),
                aisle: item.aisle,
                isChecked: false,
                sourceType: 'manual',
            };
            return [newItem, ...prev];
        });
    };

    /** Toggles the purchased checkbox state for a shopping list row. */
    const toggleShoppingItem = (itemId: string) => {
        setShoppingList((prev) =>
            prev.map((item) =>
                item.id === itemId ? { ...item, isChecked: !item.isChecked } : item
            )
        );
    };

    /** Deletes a single row from the shopping list table. */
    const removeShoppingItem = (itemId: string) => {
        setShoppingList((prev) => prev.filter((item) => item.id !== itemId));
    };

    /** Removes all purchased (checked) items from the shopping list in one click. */
    const clearCheckedShoppingItems = () => {
        setShoppingList((prev) => prev.filter((item) => !item.isChecked));
    };

    /** Restores starter demo data from seedData.ts (leaves user's API key intact). */
    const resetToSeedData = () => {
        setProfile(INITIAL_PROFILE);
        setRecipes(SEED_RECIPES);
        setMealPlan(INITIAL_MEAL_PLAN);
        setShoppingList(INITIAL_SHOPPING_LIST);
    };

    return (
        <MealPlannerContext.Provider
            value={{
                profile,
                recipes,
                mealPlan,
                shoppingList,
                geminiApiKey,
                selectedModel,
                updateProfile,
                setGeminiApiKey,
                setSelectedModel,
                addRecipes,
                removeRecipe,
                replaceRecipe,
                toggleSaveRecipe,
                clearUnsavedRecipes,
                rateRecipe,
                assignMeal,
                removeMeal,
                addManualShoppingItem,
                toggleShoppingItem,
                removeShoppingItem,
                clearCheckedShoppingItems,
                resetToSeedData,

            }}
        >
            {children}
        </MealPlannerContext.Provider>);
}

// Custom hook with a guard so consuming outside the provider fails loudly
// eslint-disable-next-line react-refresh/only-export-components
export function useMealPlanner() {
    const context = useContext(MealPlannerContext);
    if (!context) {
        throw new Error('useMealPlanner must be used within a MealPlannerProvider');
    }
    return context;
}
