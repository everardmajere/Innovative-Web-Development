/**
 * Gemini AI Service (`src/services/geminiService.ts`):
 * Handles model discovery, structured JSON recipe generation, single-card tweak regeneration,
 * and closed-loop rating memory using `@google/genai`. Includes a built-in Demo/Mock fallback
 * so the app functions smoothly even without a user-supplied API key.
 */
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import type { DietaryProfile, Recipe, StoreAisle } from "../types/mealPlanner";

/** Default Gemini model used when the user hasn't picked a custom model yet. */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash';

const STORE_AISLES: StoreAisle[] = [
    'Produce',
    'Meat & Seafood',
    'Dairy & Eggs',
    'Pantry',
    'Frozen',
    'Bakery',
    'Household & Other',
]; 

export interface GeminiModelOption {
    id: string;
    label: string;
}

/**
 * Fetches available Gemini models for the user's API key and filters out specialized
 * image, TTS, audio, robotics, and embedding models unsuitable for JSON text output.
 */
export async function listAvailableModels(apiKey: string) : Promise<GeminiModelOption[]> {
    const trimmedKey =apiKey.trim();
    if(!trimmedKey) return [];

    const ai = new GoogleGenAI({ apiKey:trimmedKey});
    const pager = await ai.models.list();
    const options: GeminiModelOption[] = [];

    for await (const m of pager) {
        // Filter out embedding/image/video-only models that don't support generateContent
        const supportsTextGen = m.supportedActions?.includes('generateContent');
        if(!m.name || !supportsTextGen) continue;

        const id = m.name.replace(/^models\//, '');
        const isTextGeminiModel =
        id.startsWith('gemini-') &&
        !/image|2.5|banana|tts|audio|robotics|computer-use|deep-research|ebedding|aqa/i.test(id);
        if(!isTextGeminiModel) continue;

        options.push({
            id,
            label: m.displayName ? `${m.displayName}(${id})` : id,
        });
    }
    
    return options;
}
// JSON schema matching our Ingredient & Recipe TypeScript interfaces
const ingredientSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        quantity: { type: Type.NUMBER },
        unit: { type: Type.STRING },
        aisle: { type: Type.STRING, enum: STORE_AISLES },
        isPantryStaple: { type: Type.BOOLEAN },
    },
    required: ['name', 'quantity', 'unit', 'aisle','isPantryStaple'],
};


const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    prepTimeMinutes: { type: Type.INTEGER },
    cookTimeMinutes: { type: Type.INTEGER },
    servings: { type: Type.INTEGER },
    calories: { type: Type.INTEGER },
    proteinGrams: { type: Type.INTEGER },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    ingredients: { type: Type.ARRAY, items: ingredientSchema },
    steps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'title',
    'description',
    'prepTimeMinutes',
    'cookTimeMinutes',
    'servings',
    'calories',
    'proteinGrams',
    'tags',
    'ingredients',
    'steps',
  ],
};

const recipeBatchSchema: Schema = {
  type: Type.ARRAY,
  items: recipeSchema,
};

type GeneratedRecipePayload = Omit<Recipe, 'id' | 'isSaved' | 'rating' | 'ratingFeedback'>;

/** Converts a raw Gemini JSON recipe payload into a full `Recipe` with a client ID and `isSaved: false`. */
function toRecipe (payload: GeneratedRecipePayload): Recipe {
    return {
        ...payload,
        id: `ai-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
        isSaved: false,
    };
}

//summarize past 4-5 star favorites and 1-2 star avoid_patterns for closed-loop memory
function buildRatingMemorySection (recipes: Recipe[]) : string {
    const favorties = recipes
    .filter((r) => (r.rating ?? 0) >= 4)
    .map(
        (r)=>
            `- "${r.title}" (${r.rating} star) ${r.ratingFeedback ? `:${r.ratingFeedback}` : ''}`
    );
    const avoidPatterns = recipes
    .filter((r) => r.rating !== undefined && r.rating <= 2)
    .map(
        (r) =>
            `- "${r.title}" ${r.rating} star) ${r.ratingFeedback ? `: ${r.ratingFeedback}`: ''}`
    );
    return `
    Preference Memory (from past ratings):
    Liked styles & flavors (4-5 stars):
    ${favorties.length >0 ? favorties.join('\n') : '- None rated highly yet'}
    avoid_patterns (1-2 stars - do NOT repeat these issues):
    ${avoidPatterns.length > 0 ? avoidPatterns.join('\n') : '- None yet'}
    `.trim();
}

/** Formats the user's dietary constraints, dislikes, cravings, and goals into a prompt block. */
function buildProfileSection(profile: DietaryProfile): string {
    return `
    Dietary Profile:
- Restrictions (strictly obey): ${profile.restrictions.join(', ') || 'None'}
- Disliked ingredients (strictly exclude): ${profile.dislikedIngredients.join(', ') || 'None'}
- Current cravings: ${profile.currentCravings.join(', ') || 'Open to anything'}
- Health goals: ${profile.healthGoals.join(', ') || 'Balanced meals'}
- Target servings per meal: ${profile.servingsPerMeal}
`.trim();
}

// Built-in Demo/Mock recipes so demo works smoothly without an API key
function buildDemoRecipes(profile: DietaryProfile, count: number): Recipe[] {
  const servings = profile.servingsPerMeal || 2;
  const pool: GeneratedRecipePayload[] = [
    {
      title: 'Roasted Turkey & White Bean Harvest Skillet',
      description:
        'Savory ground turkey simmered with creamy blended white beans, sweet bell peppers, and rosemary.',
      prepTimeMinutes: 10,
      cookTimeMinutes: 18,
      servings,
      calories: 470,
      proteinGrams: 38,
      tags: ['High Protein', 'High Fiber', 'One-Pan'],
      ingredients: [
        { name: 'Ground turkey', quantity: 1, unit: 'lb', aisle: 'Meat & Seafood', isPantryStaple: false },
        { name: 'White beans (drained)', quantity: 1, unit: 'can', aisle: 'Pantry', isPantryStaple: false },
        { name: 'Red bell pepper', quantity: 1, unit: 'count', aisle: 'Produce', isPantryStaple: false },
        { name: 'Chicken broth', quantity: 0.75, unit: 'cup', aisle: 'Pantry', isPantryStaple: false },
        { name: 'Olive oil', quantity: 1, unit: 'tbsp', aisle: 'Pantry', isPantryStaple: true },
      ],
      steps: [
        'Brown ground turkey with diced bell pepper in olive oil for 6–7 minutes.',
        'Blend half the white beans with chicken broth until velvety, then stir into the skillet with the remaining beans.',
        'Simmer 5 minutes until thickened and season with rosemary, salt, and pepper.',
      ],
    },
    {
      title: 'Crisp Apple Cinnamon Overnight Oats',
      description:
        'High-fiber rolled oats soaked with chia seeds, diced crisp apple, cinnamon, and Greek yogurt.',
      prepTimeMinutes: 6,
      cookTimeMinutes: 0,
      servings,
      calories: 360,
      proteinGrams: 22,
      tags: ['Breakfast', 'High Fiber', 'Meal Prep'],
      ingredients: [
        { name: 'Rolled oats', quantity: 1.5, unit: 'cups', aisle: 'Pantry', isPantryStaple: false },
        { name: 'Honeycrisp apple', quantity: 1, unit: 'count', aisle: 'Produce', isPantryStaple: false },
        { name: 'Greek yogurt', quantity: 1, unit: 'cup', aisle: 'Dairy & Eggs', isPantryStaple: false },
        { name: 'Chia seeds', quantity: 2, unit: 'tbsp', aisle: 'Pantry', isPantryStaple: true },
        { name: 'Ground cinnamon', quantity: 1, unit: 'tsp', aisle: 'Pantry', isPantryStaple: true },
      ],
      steps: [
        'Whisk oats, Greek yogurt, chia seeds, cinnamon, and 1.25 cups water or milk in a bowl.',
        'Fold in finely diced apple, cover, and refrigerate overnight (or at least 4 hours).',
      ],
    },
    {
      title: 'Herb-Crusted Chicken & Zucchini Sheet-Pan Bake',
      description:
        'Juicy herb-seasoned chicken breasts roasted alongside caramelized zucchini and cherry tomatoes.',
      prepTimeMinutes: 10,
      cookTimeMinutes: 22,
      servings,
      calories: 430,
      proteinGrams: 44,
      tags: ['Sheet-Pan', 'High Protein', 'Low Calorie'],
      ingredients: [
        { name: 'Chicken breast', quantity: 1.25, unit: 'lb', aisle: 'Meat & Seafood', isPantryStaple: false },
        { name: 'Zucchini', quantity: 2, unit: 'count', aisle: 'Produce', isPantryStaple: false },
        { name: 'Cherry tomatoes', quantity: 1.5, unit: 'cups', aisle: 'Produce', isPantryStaple: false },
        { name: 'Italian seasoning', quantity: 1.5, unit: 'tsp', aisle: 'Pantry', isPantryStaple: true },
        { name: 'Olive oil', quantity: 1.5, unit: 'tbsp', aisle: 'Pantry', isPantryStaple: true },
      ],
      steps: [
        'Preheat oven to 425°F (220°C). Slice zucchini into half-moons and halve cherry tomatoes.',
        'Toss chicken and vegetables with olive oil, Italian seasoning, salt, and garlic powder on a sheet pan.',
        'Roast 20–22 minutes until chicken reaches 165°F internal temperature.',
      ],
    },
  ];

  return pool.slice(0, count).map(toRecipe);
}

/**
 * Generates a batch of structured recipes using the selected Gemini model,
 * or returns tailored Demo/Mock recipes when no API key is configured.
 */
export async function generateRecipes(params:{
    profile: DietaryProfile;
    existingRecipes: Recipe[];
    apiKey: string;
    model?: string;
    count?: number;
    customPrompt?: string;
}): Promise<{ recipes: Recipe[]; usedDemoMode: boolean }> {

    const { profile, existingRecipes, apiKey, model, count =3,
        customPrompt } = params;
        const trimmedKey = apiKey.trim();
        if(!trimmedKey){
            await new Promise((resolve) => setTimeout(resolve, 600));
            return {
                recipes: buildDemoRecipes(profile, count),
                usedDemoMode: true,
            };
    }

    const existingTitles = existingRecipes.map((r)=> r.title).join(', ');
    const prompt = `Generate ${count} distinct, practical, delicious recepies tailored to this user.
    ${buildProfileSection(profile)}
    
    ${buildRatingMemorySection(existingRecipes)}
    
    Extra user request: ${customPrompt?.trim() || 'Balanced mix of quick weeknight meals.'}
    Avoid duplicating these existing titles ${existingTitles || 'None'}
    `.trim();

    const ai = new GoogleGenAI({ apiKey: trimmedKey });
    const response = await ai.models.generateContent({
        model: model?.trim() || DEFAULT_GEMINI_MODEL,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: recipeBatchSchema,
        },
    });

    if(!response.text) {
        throw new Error('Gemini returned an empty response.');
    }

    const parsed = JSON.parse(response.text) as GeneratedRecipePayload[];
    return {
        recipes: parsed.map(toRecipe),
        usedDemoMode: false,
    };
}

/**
 * Regenerates a single rejected recipe using user tweak feedback, existing titles (to prevent
 * duplicates), and rating memory—or produces a tweaked Demo card when no API key is set.
 */
export async function regenerateSingleRecipe(params: {
    rejectedRecipe: Recipe;
    tweakFeedback: string;
    profile: DietaryProfile;
    existingRecipes: Recipe[];
    apiKey: string;
    model?: string;
}): Promise<{ recipe: Recipe; usedDemoMode: boolean }> {
    const { rejectedRecipe, tweakFeedback, profile, existingRecipes, apiKey, model } = params;
    const trimmedKey = apiKey.trim();

    if(!trimmedKey) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const tweaked: GeneratedRecipePayload = {
            ...rejectedRecipe,
            title: `${rejectedRecipe.title} (Tweaked)`,
            description: `${rejectedRecipe.description} Adjusted for: ${tweakFeedback.trim() || 'quicker prep & lighter finish'}.`,
            tags: Array.from(new Set([...rejectedRecipe.tags, 'Tweaked'])),
        };
        return {
            recipe: toRecipe(tweaked),
            usedDemoMode: true,
        };
    }

    const approvedTitles = existingRecipes
    .filter((r) => r.id !== rejectedRecipe.id)
    .map((r)=> r.title)
    .join(', ');


    const prompt =`
    Replace the rejected recipe below with 1 improved recipe incorporating the user's tweak note.
    
    ${buildProfileSection(profile)}
    
    ${buildRatingMemorySection(existingRecipes)}
    
    User tweak feedback: "${tweakFeedback.trim() || 'Make it fresher and faster to prep.'}"
    do NOT duplicate these existing recipe titles: ${approvedTitles || 'None'}
    
    Rejected recipe JSON:
    ${JSON.stringify(rejectedRecipe)}
    `.trim();

    const ai = new GoogleGenAI({ apiKey: trimmedKey });
    const response = await ai.models.generateContent({
        model: model?.trim() || DEFAULT_GEMINI_MODEL,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: recipeSchema,
        },
    });

    if (!response.text) {
        throw new Error ("Gemini returned an empty response during regeneration.");
    }

    const parsed = JSON.parse(response.text) as GeneratedRecipePayload;
    return{
        recipe: toRecipe(parsed),
        usedDemoMode: false,
    };
}
