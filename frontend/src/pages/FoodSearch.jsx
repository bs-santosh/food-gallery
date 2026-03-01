import { useState } from 'react';
import { api } from '../services/api';
import { Search, Plus, Loader2, Database, Globe, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function FoodCard({ food, onAdd }) {
  return (
    <div className="glass-card p-4 mb-3" data-testid={`food-card-${food.name}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {food.source === 'usda' ? <Globe size={12} className="text-blue-400" /> : <Database size={12} className="text-vitality" />}
            <span className="text-xs text-zinc-500 uppercase">{food.source}</span>
          </div>
          <h4 className="text-white font-heading font-semibold text-sm capitalize">{food.name?.toLowerCase()}</h4>
          {food.serving_size && <p className="text-zinc-500 text-xs mt-0.5">per {food.serving_size}</p>}
        </div>
        {onAdd && (
          <button onClick={() => onAdd(food)} className="w-8 h-8 rounded-full bg-zest/10 flex items-center justify-center" data-testid={`add-food-${food.name}`}>
            <Plus size={14} className="text-zest" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 mt-3">
        <div className="text-center"><p className="font-data text-sm font-bold text-zest">{food.calories || 0}</p><p className="text-zinc-600 text-xs">Cal</p></div>
        <div className="text-center"><p className="font-data text-sm font-bold text-blue-400">{food.protein || 0}g</p><p className="text-zinc-600 text-xs">Protein</p></div>
        <div className="text-center"><p className="font-data text-sm font-bold text-amber-400">{food.carbs || 0}g</p><p className="text-zinc-600 text-xs">Carbs</p></div>
        <div className="text-center"><p className="font-data text-sm font-bold text-rose-400">{food.fat || 0}g</p><p className="text-zinc-600 text-xs">Fat</p></div>
      </div>
    </div>
  );
}

export default function FoodSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newFood, setNewFood] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '', fiber: '', serving_size: '100g', category: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setSearching(true); setMessage('');
    try {
      const res = await api.searchFoods(query);
      setResults(res);
    } catch (err) { setMessage(err.message); }
    setSearching(false);
  };

  const handleAddCustom = async () => {
    setSaving(true); setMessage('');
    try {
      await api.addCustomFood({ ...newFood, calories: Number(newFood.calories), protein: Number(newFood.protein), carbs: Number(newFood.carbs), fat: Number(newFood.fat), fiber: Number(newFood.fiber) });
      setMessage('Food added to custom database!');
      setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '', fiber: '', serving_size: '100g', category: '' });
      setShowAdd(false);
    } catch (err) { setMessage(err.message); }
    setSaving(false);
  };

  const allResults = results ? [...(results.custom || []), ...(results.usda || [])] : [];

  return (
    <div className="page-padding pt-8" data-testid="food-search-page">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-zinc-400 text-sm mb-4" data-testid="back-button">
        <ChevronLeft size={18} /> Back
      </button>
      <h1 className="text-2xl font-bold font-heading text-white mb-2">Food Search</h1>
      <p className="text-zinc-500 text-sm mb-6">Search USDA database & custom foods</p>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input data-testid="food-search-input" className="input-field" style={{ paddingLeft: 44 }}
            placeholder="Search foods (e.g. chicken, rice...)" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button data-testid="food-search-submit" type="submit" className="px-5 h-[52px] bg-zest rounded-xl text-white font-semibold" disabled={searching}>
          {searching ? <Loader2 size={18} className="animate-spin" /> : 'Go'}
        </button>
      </form>

      <button data-testid="add-custom-food-toggle" onClick={() => setShowAdd(!showAdd)}
        className="w-full glass-card p-3 mb-4 flex items-center justify-center gap-2 text-zest text-sm font-medium">
        <Plus size={16} /> {showAdd ? 'Cancel' : 'Add Custom Food'}
      </button>

      {showAdd && (
        <div className="glass-card p-4 mb-4" style={{ animation: 'scaleIn 0.2s ease' }} data-testid="add-custom-food-form">
          <h3 className="font-heading font-semibold text-white text-sm mb-3">New Custom Food</h3>
          <div className="flex flex-col gap-3">
            <input className="input-field" placeholder="Food name" value={newFood.name} onChange={(e) => setNewFood({ ...newFood, name: e.target.value })} data-testid="custom-food-name" />
            <div className="grid grid-cols-2 gap-3">
              <input className="input-field" type="number" placeholder="Calories" value={newFood.calories} onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })} data-testid="custom-food-calories" />
              <input className="input-field" type="number" placeholder="Protein (g)" value={newFood.protein} onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })} data-testid="custom-food-protein" />
              <input className="input-field" type="number" placeholder="Carbs (g)" value={newFood.carbs} onChange={(e) => setNewFood({ ...newFood, carbs: e.target.value })} data-testid="custom-food-carbs" />
              <input className="input-field" type="number" placeholder="Fat (g)" value={newFood.fat} onChange={(e) => setNewFood({ ...newFood, fat: e.target.value })} data-testid="custom-food-fat" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input className="input-field" placeholder="Serving size" value={newFood.serving_size} onChange={(e) => setNewFood({ ...newFood, serving_size: e.target.value })} />
              <input className="input-field" placeholder="Category" value={newFood.category} onChange={(e) => setNewFood({ ...newFood, category: e.target.value })} />
            </div>
            <button data-testid="save-custom-food" onClick={handleAddCustom} className="btn-primary" disabled={saving || !newFood.name}>
              {saving ? 'Saving...' : 'Save Food'}
            </button>
          </div>
        </div>
      )}

      {message && <div className="mb-4 p-3 rounded-xl bg-vitality/10 border border-vitality/20 text-vitality text-sm">{message}</div>}

      {results && (
        <div>
          <p className="text-zinc-500 text-xs mb-3">{allResults.length} result{allResults.length !== 1 ? 's' : ''} found</p>
          {allResults.length === 0 && <div className="glass-card p-6 text-center"><p className="text-zinc-500 text-sm">No foods found. Try a different search term.</p></div>}
          {allResults.map((food, i) => <FoodCard key={i} food={food} />)}
        </div>
      )}
    </div>
  );
}
