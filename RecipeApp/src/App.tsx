/**
 * Root Application Shell (`src/App.tsx`):
 * Wraps the entire app in `MealPlannerProvider` so global state persists across route changes,
 * renders the persistent `Navbar`, and configures client-side routing for all 5 pages.
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { MealPlannerProvider } from './context/MealPlannerContext';
import { GeneratorPage } from './pages/GeneratorPage';
import { RecipeBookPage } from './pages/RecipeBookPage';
import { MealPlanPage } from './pages/MealPlanPage';
import { ProfilePage } from './pages/ProfilePage';
import { ShoppingListPage } from './pages/ShoppingListPage';

function App() {
  return (
    // Provider sits outside BrowserRouter so Navbar and every routed page share the same live state
    <MealPlannerProvider>
      <BrowserRouter>
      <div className='min-h-screen bg-slate-950 text-slate-100'>
        <Navbar />
        <main className='mx-auto max-w-6xl px-4 py-8 sm:px-6'>
          <Routes>
            {/* Default landing path and unknown URLs redirect to the AI Generator */}
            <Route path="/" element={<Navigate to="/generate" replace />} />
            <Route path="/generate" element={<GeneratorPage />} />
            <Route path="/recipes" element={<RecipeBookPage />} />
            <Route path="/plan" element={<MealPlanPage />} />
            <Route path="/shopping" element={<ShoppingListPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/generate" replace />} />
          </Routes>
        </main>
      </div>
      </BrowserRouter>
    </MealPlannerProvider>
  );
}

export default App