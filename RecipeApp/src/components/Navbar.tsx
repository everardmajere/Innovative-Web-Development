/**
 * Top Navigation Bar (`src/components/Navbar.tsx`):
 * Renders persistent route links across all 5 pages with active-tab styling (`NavLink`)
 * and a live badge displaying the count of unchecked grocery items from Context.
 */
import { NavLink } from 'react-router-dom';
import { useMealPlanner }  from '../context/MealPlannerContext';

const NAV_LINKS = [
    { to: '/generate', label: 'AI Generator' },
    { to: '/recipes', label: 'Recipe Book'},
    { to: '/plan', label: '2 Week Plan' },
    { to: '/shopping', label: 'Shopping List' },
    { to: '/profile', label: 'Dietary Profile' },
] as const;

export function Navbar() {
    const { shoppingList } = useMealPlanner();
    // Live count of remaining groceries to buy, shown as a badge on the Shopping List tab
    const uncheckedCount = shoppingList.filter((item) => !item.isChecked).length;

    return (
        <header className='sticky top-0 z-30 border-b-slate-800 bg-slate-900/85 backdrop-blur'>
            <div className='mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6'>
                <div className='flex items-center gap-2.5'>
                    <span className='inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 font-bold'>
                    MP
                    </span>
                    <div>
                        <p className='text-sm font-semibold tracking-tight text-slate-100'>
                            PantryAI
                        </p>
                        <p className='text-xs text-slate-400'>
                            Meal Planner & Grocery Tracker
                        </p>
                    </div>
                </div>

                <nav aria-label='Main navigation' className='flex flex-wrap items-center gap-1.5'>
                    {NAV_LINKS.map((link) => (
                        <NavLink
                        key={link.to}
                        to={link.to}
                        className={({isActive}) =>
                            `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors
                        ${
                            isActive
                            ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                        }`
                    }
                    >
                    <span>{link.label}</span>
                    {link.to === '/shopping' && uncheckedCount > 0 && (
                        <span className='rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-300'>
                            {uncheckedCount}
                        </span>
                    )}
                    </NavLink>
                    ))}
                </nav>
            </div>
        </header>
    )
}