/**
 * Recipe Rating Modal (`src/components/RatingModal.tsx`):
 * Reusable dialog allowing users to rate any recipe (1-5 stars) and add tasting notes.
 * Saved ratings feed back into Gemini prompts as preferences (4-5★) or avoid_patterns (1-2★).
 */
import { useState, type SubmitEvent } from 'react';
import { useMealPlanner } from '../context/MealPlannerContext';
import type { Recipe } from '../types/mealPlanner';

interface RatingModalProps {
    recipe: Recipe;
    onClose: ()=>void;
}

export function RatingModal({ recipe, onClose }: RatingModalProps) {
    const { rateRecipe } = useMealPlanner();
    const [rating, setRating] = useState<number>(recipe.rating ?? 5);
    const [feedback, setFeedback] = useState<string>(recipe.ratingFeedback ??'');

    /** Persists the star rating + optional feedback note into Context and closes the modal. */
    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        rateRecipe(recipe.id, rating, feedback);
        onClose();
    };

    return (
        <div
        role="dialog"
        aria-modal ='true'
        aria-labelledby='rating-modal-title'
        className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm'>
            <div className='w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl'>
                <h2 
                id='rating-modal-title'
                className='text-lg font-semibold text-slate-100'
                >
                    Rate Recipe
                </h2>
                <p className='mt-1 text-sm text-emerald-400'>{recipe.title}</p>

                <form onSubmit={handleSubmit} className='mt-5 space-y-5'>
                    <div>
                        <span className='mb-2 block text-sm font-medium text-slate-200'>
                            Your Rating ({rating} / 5)
                        </span>
                        <div className='flex items-center gap-2'>
                            {[1,2,3,4,5].map((star) => (
                                <button
                                key={star}
                                type='button'
                                onClick={()=>setRating(star)}
                                aria-label={`Rate ${star} out of 5 stars`}
                                className={`rounded-lg px-2.5 py-1.5 text-xl transition-colors ${star <= rating
                                    ? 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/40'
                                    : 'bg-slate-800 text-slate-500 hover:text-slate-300'
                                }`}
                                >
                                ★
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label
                        htmlFor='rating-feedback'
                        className='mb-1.5 block text-sm font-medium text-slate-200'
                        >
                            Tasting Notes (feeds future AI suggestions)
                        </label>
                        <textarea
                        id="rating-feedback"
                        rows={3}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="e.g., Loved the sauce, too much prep time on weeknights"
                        className='w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500'
                        />
                        <p className='mt-1.5 text-xs text-slate-400'>
                            4-5★ meals guide flavor preferences; 1-2★ notes become avoid patters.
                        </p>
                    </div>

                    <div className='flex justify-end gap-2.5'>
                        <button
                        type='button'
                        onClick={onClose}
                        className='rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700'
                        >
                            Cancel
                        </button>
                        <button
                        type='submit'
                        className='rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500'
                        >
                            Save Rating
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}