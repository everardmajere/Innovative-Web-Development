/**
 * Dietary & Goal Profile Page (`src/pages/ProfilePage.tsx` — Route: `/profile`):
 * Displays a summary of active dietary restrictions and renders `DietaryProfileForm`
 * for editing preferences, servings, browser-stored Gemini API key, and AI model.
 */
import { useMealPlanner } from "../context/MealPlannerContext";
import { DietaryProfileForm } from "../components/DietaryProfileForm";

export function ProfilePage() {
    const { profile } = useMealPlanner();

    return (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
            <header className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm mb-7">
            <h1 className="text-2xl font-bold text-slate-100">Dietary & Goal Profile</h1>
            <p className="mt-2 text-sm text-slate-400">
                Restrictions: {profile.restrictions.join(', ') || 'None'}
            </p>
            </header>

            <DietaryProfileForm />
        </section>
    );
}