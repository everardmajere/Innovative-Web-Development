/**
 * Dietary & Settings Form (`src/components/DietaryProfileForm.tsx`):
 * Controlled form for editing dietary restrictions, disliked ingredients, cravings,
 * health goals, servings, and browser-stored Gemini API key + dynamic model selector.
 */
import { useEffect, useState, type SubmitEvent } from "react";
import { INITIAL_PROFILE } from "../data/seedData";
import { useMealPlanner } from "../context/MealPlannerContext";
import { DEFAULT_GEMINI_MODEL, listAvailableModels, type GeminiModelOption } from "../services/geminiService";


// Split comma-separated input into clean non-empty array items
function parseCsvList(raw: string): string[] {
    return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function DietaryProfileForm() {
    const {
        profile,
        geminiApiKey,
        selectedModel,
        updateProfile,
        setGeminiApiKey,
        setSelectedModel,
        resetToSeedData,
    } = useMealPlanner();

    // Comma-separated draft strings keep typing smooth without fighting cursor/commas
    const [restrictionsText, setRestrictionsText] = useState(
        profile.restrictions.join(', ')
    );
    const [dislikedText, setDislikedText] = useState(
        profile.dislikedIngredients.join(', ')
    );
    const [cravingsText, setCravingsText] = useState(
        profile.currentCravings.join(', ')
    );
    const [goalsText, setGoalsText] = useState(profile.healthGoals.join(', ')
    );
    const [servingsPerMeal, setServingsPerMeal] = useState(
        profile.servingsPerMeal 
    );
    const [apikeyDraft, setApiKeyDraft] = useState(geminiApiKey);
    const [showKey, setShowKey] = useState(false);
    const [savedNotice, setSavedNotice] = useState('');
    const [modelDraft, setModeldraft] = useState(selectedModel);
    const [modelOptions, setModelOptions] = useState<GeminiModelOption[]>([]);
    const [loadingModels, setLoadingModels] = useState(false);
    const [modelError, setModelError] = useState('');

    /** Manually fetches Gemini models for the currently entered API key draft. */
    const fetchModelsForKey = async (keyToUse: string) =>{
        if(!keyToUse.trim()) {
            setModelOptions([]);
            setModelError('');
            return;
        } 

        setLoadingModels(true);
        setModelError('');
        try{
            const options = await
             listAvailableModels(keyToUse);
             setModelOptions(options);

             // If current draft isn't in the fetched list, keep it or default to first match
             if (options.length > 0 && !options.some((o) => o.id === modelDraft)) {
                const hasDefault = options.some((o) => o.id === DEFAULT_GEMINI_MODEL);
                setModeldraft( hasDefault ? DEFAULT_GEMINI_MODEL : options[0].id);
             }
            } catch (err) {
                setModelError (
                    err instanceof Error ? err.message : 'Failed to load models for this key.'
                );
             } finally {
                setLoadingModels(false);
        }
    };

// Auto-load available models when a saved key exists (setState runs only in async callbacks)
useEffect(() => {
  const trimmed = geminiApiKey.trim();
  if (!trimmed) return;

  let cancelled = false;
  listAvailableModels(trimmed)
    .then((options) => {
      if (cancelled) return;
      setModelOptions(options);
      setModelError('');
      setModeldraft((current) => {
        if (options.length > 0 && !options.some((o) => o.id === current)) {
          const hasDefault = options.some((o) => o.id === DEFAULT_GEMINI_MODEL);
          return hasDefault ? DEFAULT_GEMINI_MODEL : options[0].id;
        }
        return current;
      });
    })
    .catch((err) => {
      if (cancelled) return;
      setModelError(
        err instanceof Error ? err.message : 'Failed to load models for this key.'
      );
    });

  return () => {
    cancelled = true;
  };
}, [geminiApiKey]);


/** Persists all form fields, API key, and selected model into Context + localStorage. */
const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
       e.preventDefault();
       updateProfile({
        restrictions: parseCsvList(restrictionsText),
        dislikedIngredients: parseCsvList(dislikedText),
        currentCravings: parseCsvList(cravingsText),
        healthGoals: parseCsvList(goalsText),
        servingsPerMeal: Math.max(1, Number(servingsPerMeal) || 1),
       });
       setGeminiApiKey(apikeyDraft);
       setSelectedModel(modelDraft);
       setSavedNotice('Profile and settings saved to storage.');
       setTimeout(() => setSavedNotice(''), 3000); 
    };

/** Restores pre-seeded demo data in Context and resets the local draft inputs to match. */
const handleReset = () => {
  resetToSeedData();
  setRestrictionsText(INITIAL_PROFILE.restrictions.join(', '));
  setDislikedText(INITIAL_PROFILE.dislikedIngredients.join(', '));
  setCravingsText(INITIAL_PROFILE.currentCravings.join(', '));
  setGoalsText(INITIAL_PROFILE.healthGoals.join(', '));
  setServingsPerMeal(INITIAL_PROFILE.servingsPerMeal);
  setSavedNotice('Restored starter demo data.');
  setTimeout(() => setSavedNotice(''), 3000);
};

// const inputStyles =
//     'w-full rounded-lg border border-slate-700 bf-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500';

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
                <div>
                    <label
                    htmlFor="restrictions"
                    className="form-label"
                    >
                        Dietary Restrictions (comma-separated)
                    </label>
                    <input
                    id="restrictions"
                    type="text"
                    value={restrictionsText}
                    onChange={(e) => setRestrictionsText(e.target.value)}
                    placeholder="e.g., No shellfish, Minimal lactose"
                    className="form-input"
                    />
                </div>
                <div>
                    <label
                    htmlFor="disliked"
                    className="form-label"
                    >
                        Disliked Ingredients (comma-separated)
                    </label>
                    <input
                    id="disliked"
                    type="text"
                    value={dislikedText}
                    onChange={(e) => setDislikedText(e.target.value)}
                    placeholder="e.g., Broccoli, Corn, Onions"
                    className="form-input"
                    />
                </div>
                <div>
                    <label
                    htmlFor="cravings"
                    className="form-label"
                    >
                        Current Cravings & Moods (comma-separated)
                    </label>
                    <input 
                    id="cravings"
                    type="text"
                    value={cravingsText}
                    onChange={(e) => setCravingsText(e.target.value)}
                    placeholder="e.g., Mediterranean, Sheet-pan comfort"
                    className="form-input"
                    />
                </div>
                <div>
                    <label
                    htmlFor="goals"
                    className="form-label"
                    >
                        Health Goals (comma-separated)
                    </label>
                    <input
                    id="goals"
                    type="text"
                    value={goalsText}
                    onChange={(e) => setGoalsText(e.target.value)}
                    placeholder="e.g., High protein, High fiber"
                    className="form-input"
                    />
                </div>
            </div>
            <div className="max-w-xs">
                <label
                htmlFor="servings"
                className="form-label"
                >
                    Default Servings per Meal
                </label>
                <input
                id="servings"
                type="number"
                min={1}
                max={12}
                value={servingsPerMeal}
                onChange={(e) => setServingsPerMeal(Number(e.target.value))}
                className="form-input"
                />
            </div>

            { /* Browser-only Gemini API key setting with Demo Fallback indicator */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                htmlFor="gemini-key"
                className="form-label"
                >
                    Gemini API Key (Optional - stored locally in your browser)
                </label>
                <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${apikeyDraft.trim()
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
                }`}
                >
                    {apikeyDraft.trim() ? 'Live Gemini Mode' : 'Demo Fallback Mode'}
                </span>
                </div>
                <div className="mt-2 flex gap-2">
                    <input
                    id="gemini-key"
                    type={showKey ? 'text' : 'password'}
                    value={apikeyDraft}
                    onChange={(e) => setApiKeyDraft(e.target.value)}
                    placeholder="Paste AIza... key or leave blank for built-in Demo Mode"
                    className="form-input"
                    />
                    <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    className="form-button"
                    >
                     {showKey ? 'Hide' :'Show'}
                    </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                    Never hardcoded in source files. Leave blank to generate realistic mock recipes without an API key.
                </p>
            </div>

            <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                    htmlFor="gemini-model"
                    className="form-label">
                        Gemini Model
                    </label>
                    <button
                    type="button"
                    disabled={!apikeyDraft.trim() || loadingModels}
                    onClick={() => void
                        fetchModelsForKey(apikeyDraft)}
                        className=" form-button disabled:text-slate-500"
                        >
                            {loadingModels ? 'Loading models...' : 'Refresh models'}
                        </button>
                </div>
                <select
                id="gemini-model"
                value={modelDraft}
                onChange ={(e) => setModeldraft(e.target.value)}
                disabled={!apikeyDraft.trim()}
                className="form-input mt-1.5 disabled:opacity-50"
                >
                    {modelOptions.length === 0 ?(
                        <option value ={DEFAULT_GEMINI_MODEL}>
                            {DEFAULT_GEMINI_MODEL} (default)
                            </option>
                    ) : (
                    modelOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                            {option.label}
                        </option>
                    ))
                )}
                </select>
                { modelError && (
                    <p className="mt-1.5 text-xs text-rose-400">
                        {modelError}
                    </p>
                )}
            </div>

            {savedNotice && (
                <p className="rounded-lg boarder border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
                    {savedNotice}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <button
                type="submit"
                className="form-button"
                > 
                Save Profile & Settings
                </button>
                <button
                type="button"
                onClick={handleReset}
                className ="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors">
                    Reset Demo Data
                </button>
            </div>
        </form>
    
    );
}