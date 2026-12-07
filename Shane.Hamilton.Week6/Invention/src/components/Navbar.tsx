import { NavLink } from 'react-router-dom'


const NAV_LINKS = [
    { to: '/home', label: 'Home' },
    { to: '/inventor', label: 'Inventor' },
    { to: '/history', label: 'History' },
] as const


export function NavBar() {

    return (
        <header className='sticky top-0 z-30 border-b-slate-800 bg-slate-900/85 backdrop-blur'>
            <div className='mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-6'>

                <nav aria-label='Main navigation' className='flex flex-wrap items-center gap-1.5'>
                    {NAV_LINKS.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors
                        ${isActive
                                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                                }`
                            }
                        >
                            <span>{link.label}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>
        </header>
    )
}