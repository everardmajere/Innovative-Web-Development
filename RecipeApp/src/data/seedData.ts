/**
 * Pre-Seeded Starter Data (`src/data/seedData.ts`):
 * Hydrates localStorage on first launch so every page (Profile, Recipe Book,
 * 2-Week Plan, and Shopping List) works immediately without a backend or API key.
 */
import type {
    DietaryProfile,
    MealPlanEntry,
    Recipe,
    ShoppingListItem,
} from '../types/mealPlanner';

/** Default dietary constraints, dislikes, and health goals loaded on first visit. */
export const INITIAL_PROFILE: DietaryProfile = {
    restrictions: [ 'No fish', 'limited red meat', 'minimal lactose', 'beans need to be blended'],
    dislikedIngredients: ['broccoli', 'corn', 'spinach', 'banana', 'coconut'],
    currentCravings: ['none'],
    healthGoals: ['weight loss', 'addative focused healthy meals', 'high fiber'],
    servingsPerMeal: 3,
};

/** Four starter recipes across dinner, lunch, breakfast, and snack (including sample ratings). */
export const SEED_RECIPES: Recipe[] = [
    {
        id: 'recipe-1',
        title: 'Creamy Cheddar-Garlic Chicken & Sweet Pea Pasta',
        description: 'A rich, comforting stovetop cheddar pasta where pureed white beans create a thick cheese sauce without heavy cream.',
        prepTimeMinutes: 10,
        cookTimeMinutes: 20,
        servings: 3,
        calories: 450,
        proteinGrams: 30,
        tags: ['pasta', 'chicken', 'comfort food'],
        ingredients: [
            {name: 'dry pasta (rotini, penne, or shells)', quantity: 12, unit: 'oz', aisle: 'Pantry', isPantryStaple: false,}, 
            {name: 'chicken breast', quantity: .75, unit: 'lb', aisle: 'Frozen', isPantryStaple: false,},
            {name: 'butter or oil', quantity: 1, unit: 'tbsp', aisle: 'Dairy & Eggs', isPantryStaple: true,},
            {name: 'garlic powder', quantity: 1, unit: 'tsp', aisle: 'Pantry', isPantryStaple: true, },
            {name: 'onion powder', quantity: 0.5, unit: 'tsp', aisle: 'Pantry', isPantryStaple: true,},
            {name: 'Dijon mustard', quantity: 1, unit: 'tsp', aisle: 'Pantry', isPantryStaple: true,},
            {name: 'white beans (canned, drained)', quantity: 1, unit: 'can', aisle: 'Pantry', isPantryStaple: true,},
            {name: 'frozen sweet peas',  quantity: 1, unit: 'bag', aisle: 'Frozen', isPantryStaple: false,},
            {name: 'chicken broth', quantity: 1.5, unit: 'cup', aisle: 'Pantry', isPantryStaple: false,},
            {name: 'cheddar cheese (shredded)', quantity: 1.25, unit: 'cup', aisle: 'Dairy & Eggs', isPantryStaple: false,},
        ],
        steps: [
            'Boil Pasta & Peas (10 mins): Boil 12 oz pasta in salted water for 9-10 minutes until al dente, tossing the frozen sweet peas into the boiling water during the last 2 minutes. Reserve 1/2 cup pasta water, then drain.',
            'Cook Chicken (6 mins): Meanwhile, heat 1 tbsp butter/oil in a large deep skillet over medium-high heat. Season diced chicken with salt, pepper, garlic powder, and onion powder; sauté for 6 minutes until browned and cooked through.',
            'Blend Cheese Sauce (2 mins): Blend the drained white beans, 1.5 cups warm chicken broth, and 1 tsp mustard for 45 seconds until completely smooth.',
            'Combine & Melt (3 mins): Turn skillet heat to low. Pour the smooth bean-broth mixture into the chicken, stir in 1.25 cups shredded cheddar until melted, and fold in the drained pasta and peas (adding splashes of pasta water if needed).'
        ],
        isSaved: true,
        rating: 4.5,
        ratingFeedback: 'Delicious, would make again. Sad when someone else ate the leftoovers. Added some nutritional yeast to the sauce.',
    },
    {
    id: 'recipe-2',
    title: 'Mediterranean Chicken Quinoa Bowl',
    description:
      'Warm herbed quinoa topped with seared chicken breast, cucumber, cherry tomatoes, and feta.',
    prepTimeMinutes: 15,
    cookTimeMinutes: 20,
    servings: 2,
    calories: 590,
    proteinGrams: 46,
    tags: ['Mediterranean', 'Meal Prep', 'High Protein'],
    ingredients: [
      { name: 'Chicken breast', quantity: 12, unit: 'oz', aisle: 'Meat & Seafood', isPantryStaple: false },
      { name: 'Quinoa', quantity: 1, unit: 'cup', aisle: 'Pantry', isPantryStaple: false },
      { name: 'Cherry tomatoes', quantity: 1, unit: 'cup', aisle: 'Produce', isPantryStaple: false },
      { name: 'Cucumber', quantity: 1, unit: 'count', aisle: 'Produce', isPantryStaple: false },
      { name: 'Feta cheese', quantity: 3, unit: 'oz', aisle: 'Dairy & Eggs', isPantryStaple: false },
      { name: 'Olive oil', quantity: 1, unit: 'tbsp', aisle: 'Pantry', isPantryStaple: true },
    ],
    steps: [
      'Rinse quinoa and simmer in 2 cups water for 15 minutes until fluffy.',
      'Season chicken breast with salt, pepper, and oregano; sear in olive oil 6 minutes per side and slice.',
      'Assemble bowls with quinoa, diced cucumber, halved tomatoes, sliced chicken, and crumbled feta.',
    ],
    isSaved: true,
  },
  {
    id: 'recipe-3',
    title: 'Greek Yogurt Berry & Chia Parfait',
    description:
      'Creamy protein-packed yogurt layered with mixed berries, chia seeds, and crunchy honey granola.',
    prepTimeMinutes: 5,
    cookTimeMinutes: 0,
    servings: 2,
    calories: 320,
    proteinGrams: 24,
    tags: ['Quick Breakfast', 'No-Cook', 'High Protein'],
    ingredients: [
      { name: 'Greek yogurt', quantity: 2, unit: 'cups', aisle: 'Dairy & Eggs', isPantryStaple: false },
      { name: 'Mixed berries', quantity: 1, unit: 'cup', aisle: 'Produce', isPantryStaple: false },
      { name: 'Granola', quantity: 0.5, unit: 'cup', aisle: 'Pantry', isPantryStaple: false },
      { name: 'Chia seeds', quantity: 2, unit: 'tbsp', aisle: 'Pantry', isPantryStaple: true },
    ],
    steps: [
      'Spoon Greek yogurt into two bowls or mason jars.',
      'Top with mixed berries, granola, and chia seeds right before serving.',
    ],
    isSaved: true,
    rating: 4,
    ratingFeedback: 'Great weekday breakfast, could use a drizzle of honey.',
  },
  {
    id: 'recipe-4',
    title: 'Garlic Edamame & Sesame Crunch',
    description:
      'Steamed edamame pods tossed in toasted sesame oil, garlic, and flaky sea salt for a savory snack.',
    prepTimeMinutes: 3,
    cookTimeMinutes: 6,
    servings: 2,
    calories: 210,
    proteinGrams: 17,
    tags: ['Snack', '10-Minute', 'Plant-Forward'],
    ingredients: [
      { name: 'Frozen edamame pods', quantity: 10, unit: 'oz', aisle: 'Frozen', isPantryStaple: false },
      { name: 'Sesame oil', quantity: 1, unit: 'tsp', aisle: 'Pantry', isPantryStaple: true },
      { name: 'Garlic cloves', quantity: 2, unit: 'count', aisle: 'Produce', isPantryStaple: false },
    ],
    steps: [
      'Steam or microwave frozen edamame pods according to package directions.',
      'Sauté minced garlic in sesame oil for 30 seconds, toss with warm pods, and finish with sea salt.',
    ],
    isSaved: false,
  },
];


/** Starter Week 1 meal assignments linking days/slots to seeded recipes. */
export const INITIAL_MEAL_PLAN: MealPlanEntry[] =[
    {id: 'plan-1', day: 'Monday', slot: 'Dinner', recipeId: 'recipe-1'},
    {id: 'plan-2', day: 'Tuesday', slot: 'Lunch', recipeId: 'recipe-2'},
    {id: 'plan-3', day: 'Wednesday', slot: 'Breakfast', recipeId: 'recipe-3'},   
];

/** Pre-populated grocery items showing both meal-linked ('recipe') and ad-hoc ('manual') entries. */
export const INITIAL_SHOPPING_LIST: ShoppingListItem[] = [
    { id: 'item-1', 
        name: 'dry pasta (rotini, penne, or shells)', 
        quantity: 12, 
        unit: 'oz', 
        aisle: 'Pantry', 
        isChecked: false, 
        sourceType: 'recipe', 
        linkedMealEntryId: 'plan-1'
     },
    { id: 'item-2', 
        name: 'chicken breast', 
        quantity: 0.75,
        unit: 'lb',
        aisle: 'Frozen',
        isChecked: false,
        sourceType: 'recipe',
        linkedMealEntryId: 'plan-1'
     },
    { id: 'item-3', 
        name: 'butter', 
        quantity: 1,
        unit: 'tbsp',
        aisle: 'Dairy & Eggs',
        isChecked: false,
        sourceType: 'recipe',
        linkedMealEntryId: 'plan-1'
    },
    {
        id: 'item-4',
        name: 'frozen sweet peas',
        quantity: 1,
        unit: 'bag',
        aisle: 'Frozen',
        isChecked: false,
        sourceType: 'recipe',
        linkedMealEntryId: 'plan-1'
    },
    {
        id: 'item-5',
        name: 'white beans',
        quantity: 1,
        unit: 'can',
        aisle: 'Pantry',
        isChecked: false,
        sourceType: 'recipe',
        linkedMealEntryId: 'plan-1'
    },
    {
        id: 'shop-3',
        name: 'Greek yogurt',
        quantity: 2,
        unit: 'cups',
        aisle: 'Dairy & Eggs',
        isChecked: false,
        sourceType: 'recipe',
        linkedMealEntryId: 'plan-3',
    },
    {
        id: 'shop-4',
        name: 'Paper Towels',
        quantity: 1,
        unit: 'pack',
        aisle: 'Household & Other',
        isChecked: false,
        sourceType: 'manual',
    },
    {
        id: 'shop-5',
        name: 'Sourdough Bread',
        quantity: 1,
        unit: 'loaf',
        aisle: 'Bakery',
        isChecked: true,
        sourceType: 'manual',
    },
];