/**
 * Core TypeScript Data Models (`src/types/mealPlanner.ts`):
 * Single source of truth shared across starter seed data, React Context state,
 * UI components, and the Gemini JSON responseSchema.
 */

// Constrained union types prevent typos in aisles, calendar days, and meal slots.
export type StoreAisle =
| 'Produce'
| 'Meat & Seafood'
| 'Dairy & Eggs'
| 'Pantry'
| 'Frozen'
| 'Bakery'
| 'Household & Other';

export type DayOfWeek =
| 'Monday'
| 'Tuesday'
| 'Wednesday'
| 'Thursday'
| 'Friday'
| 'Saturday'
| 'Sunday';

export type MealSlot =
| 'Breakfast'
| 'Lunch'
| 'Dinner'
| 'Snack';

/** User preferences, dietary constraints, and goals used to steer Gemini recipe prompts. */
export interface DietaryProfile {
    restrictions: string[]; // e.g., ['gluten-free', 'nut-free']
    dislikedIngredients: string[];
    currentCravings: string[];
    healthGoals: string[];
    servingsPerMeal: number;
}

/** Single recipe ingredient with store-aisle categorization for grocery grouping. */
export interface Ingredient {
    name: string;
    quantity: number;
    unit: string; // e.g., 'oz', 'g', 'tbsp', 'count'
    aisle: StoreAisle;
    isPantryStaple: boolean; // Indicates if the ingredient is a common pantry staple
}

/** Full recipe card model including nutrition stats, saved state, and post-meal rating memory. */
export interface Recipe {
    id: string;
    title: string;
    description: string;
    prepTimeMinutes: number;
    cookTimeMinutes: number;
    servings: number;
    calories: number;
    proteinGrams: number;
    tags: string[];
    ingredients: Ingredient[];
    steps: string[];
    isSaved: boolean;
    rating?: number; // Optional rating out of 5; feeds closed-loop AI memory
    ratingFeedback?: string; // optional user note
}

/** Links a specific day, slot, and optional week (1 or 2) to a Recipe by ID. */
export interface MealPlanEntry {
    id: string;
    day: DayOfWeek;
    slot: MealSlot;
    recipeId: string;
    week?: 1 |2; // Optional so existing Week 1 localStorage entries default cleanly to week 1
}

/** Grocery row supporting both meal-synced ingredients and manual ad-hoc household items. */
export interface ShoppingListItem {
    id: string;
    name: string;
    quantity: number;
    unit: string;
    aisle: StoreAisle;
    isChecked: boolean;
    sourceType: 'recipe' | 'manual'; // Indicates if the item was added from a recipe or manually
    linkedMealEntryId?: string; //set for meal-synced items; undefined for manual items
}