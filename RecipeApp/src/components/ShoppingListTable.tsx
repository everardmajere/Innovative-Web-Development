/**
 * Interactive Grocery CRUD Table (`src/components/ShoppingListTable.tsx`):
 * Renders a semantic HTML `<table>` combining meal-synced ingredients and manual household items.
 * Supports Add Record (with duplicate manual merging), Remove Record, check-off toggles,
 * store-aisle filtering, and bulk-clearing checked rows.
 */
import { useState, type SubmitEvent } from 'react';
import { useMealPlanner } from '../context/MealPlannerContext';
import type { StoreAisle } from '../types/mealPlanner';

const AISLES: StoreAisle[] = [
    'Produce',
    'Meat & Seafood',
    'Dairy & Eggs',
    'Pantry',
    'Frozen',
    'Bakery',
    'Household & Other',
];


export function ShoppingListTable() {
    const {
     shoppingList,
    addManualShoppingItem,
    toggleShoppingItem,
    removeShoppingItem,
    clearCheckedShoppingItems,
  } = useMealPlanner();

  // Controlled inputs for the "Add Record" manual item form
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('');
  const [aisle, setAisle] = useState<StoreAisle>('Household & Other');
  const [selectedAisle, setSelectedAisle] = useState<'All' | StoreAisle>('All');

  /** Validates and adds a manual non-meal item (Context merges matching unchecked manual rows). */
  const handleAddItem = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    addManualShoppingItem({
        name,
        quantity: Math.max(0.1, Number(quantity) || 1),
        unit: unit.trim() || 'count',
        aisle,
    });

    // Reset name & quantity for rapid entry; keep unit/ aisle convenient
    setName('');
    setQuantity('1');
  };

  // Derived filtered + sorted list (unchecked items first, then checked)
  const filteredItems = shoppingList
  .filter(
    (item) => selectedAisle ==='All' || item.aisle === selectedAisle
  )
  .sort((a, b) => Number(a.isChecked)- Number(b.isChecked));

  const checkedCount = shoppingList.filter((item) => item.isChecked).length;

  return (
    <div className='space-y-6'>
        {/* Add Manual Record Form */}
        <form
        onSubmit={handleAddItem}
        className='grid gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-2lg:grid-cols-[2fr_1fr_1fr_1.5fr_auto]'
        >
            <div>
                <label
                htmlFor="item-name"
                className='form-label'
                >
                    Item Name
                </label>
                <input
                id="item-name"
                type='text'
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='e.g., Dish soap, Coffee beans'
                className="form-input"
                />
            </div>
<div>
          <label
            htmlFor="item-qty"
            className="form-label"
          >
            Qty
          </label>
          <input
            id="item-qty"
            type="number"
            step="any"
            min="0.1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className='form-input'
          />
        </div>

        <div>
          <label
            htmlFor="item-unit"
            className="form-label"
          >
            Unit
          </label>
          <input
            id="item-unit"
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="pack, oz, count"
            className="form-input"
          />
        </div>

        <div>
          <label
            htmlFor="item-aisle"
            className="form-label"
          >
            Store Aisle
          </label>
          <select
            id="item-aisle"
            value={aisle}
            onChange={(e) => setAisle(e.target.value as StoreAisle)}
            className="form-input"
          >
            {AISLES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            + Add Item
          </button>
        </div>
      </form>

      {/* Aisle Filter Bar & Bulk Clear */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-1.5'>
            {(['All', ...AISLES] as const).map((tab) => (
                <button
                key={tab}
                type = "button"
                onClick={() => setSelectedAisle(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedAisle === tab
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                }`}
                >
                {tab}
                </button>
            ))}
        </div>
        
        {checkedCount >0 && (
            <button
            type='button'
            onClick={clearCheckedShoppingItems}
            className='form-button'
            >
                Clear Checked ({checkedCount})
            </button>
        )}
      </div>

      {/* Interactive Grocery Table */}
      <div className='overflow-x-auto rounded-xl border border-slate-800'>
        <table className='w-full border-collapses text-left text-sm'>
            <thead className='bg-slate-950/90 text-xs uppercase tracking-wider text-slate-400'>
            <tr className='border-b border-slate-800'>
              <th className="px-4 py-3 font-medium">Purchased</th>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Aisle</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
            </thead>
            <tbody className='divide-y divide-slate-800 bg-slate-900/50'>
                {filteredItems.length === 0 ? (
                    <tr>
                        <td
                        colSpan={6}
                        className='px-4 py-8 text-center text-sm text-slate-400'
                        >
                            No grocery items match this filter.
                        </td>
                    </tr>
                    ) : (
                        filteredItems.map((item) => (
                            <tr
                            key={item.id}
                            className='transition-colors hover:bg-slate-800/40'
                            >
                                <td className='px-4 py-3'>
                                    <input
                                    type='checkbox'
                                    checked={item.isChecked}
                                    onChange={() => toggleShoppingItem(item.id)}
                                    aria-label={`Mark $item.name} as purchased`}
                                    className='h-4 w-4 rounded border-slate-600 bg-slate-950 text-emerald-500 focus:ring-emerald-500'
                                    />
                                </td>
                                <td
                                className={`px-4 py-3 font-medium ${item.isChecked 
                                ? 'text-slate-500 line-through'
                                : 'text-slate-100'
                                }`}
                                >
                                    {item.name}
                                </td>
                                <td className='px-4 py-3 text-slate-300'>
                                    {item.quantity} {item.unit}
                                </td>
                                <td className='px-4 py-3 text-slate-300'>{item.aisle}</td>
                                <td className='px-4 py3'>
                                    <span
                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${item.sourceType === 'recipe'
                                        ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30'
                                        : 'bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30'
                                    }`}
                                    >
                                        {item.sourceType === 'recipe' ? 'Meal Plan' : 'Manual'}
                                    </span>
                                </td>
                                <td className='px-4 py-3 text-right'>
                                    <button
                                    type='button'
                                    onClick={() => removeShoppingItem(item.id)}
                                    className='rounded-md px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300'
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
            </tbody>
        </table>
      </div>
    </div>
  )
}
