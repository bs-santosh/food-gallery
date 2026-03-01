import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Edit3, Save, Plus, Trash2, ChevronLeft, Loader2 } from 'lucide-react';

function TagCard({ tag, index, editing, onUpdate, onDelete }) {
  const [localTag, setLocalTag] = useState(tag);

  useEffect(() => { setLocalTag(tag); }, [tag]);

  const handleChange = (field, value) => {
    const updated = { ...localTag, [field]: field === 'name' || field === 'description' ? value : Number(value) || 0 };
    setLocalTag(updated);
    onUpdate(index, updated);
  };

  return (
    <div className="glass-card p-4 mb-3" data-testid={`tag-card-${index}`}>
      <div className="flex items-start justify-between mb-2">
        {editing ? (
          <input
            data-testid={`tag-name-input-${index}`}
            className="input-field text-base font-semibold"
            style={{ height: 40, fontSize: 15 }}
            value={localTag.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />
        ) : (
          <h4 className="text-white font-heading font-semibold">{localTag.name}</h4>
        )}
        {editing && (
          <button onClick={() => onDelete(index)} className="ml-2 text-berry" data-testid={`tag-delete-${index}`}>
            <Trash2 size={16} />
          </button>
        )}
      </div>
      {editing ? (
        <input
          data-testid={`tag-desc-input-${index}`}
          className="input-field mb-3 text-sm"
          style={{ height: 36, fontSize: 13 }}
          value={localTag.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Description"
        />
      ) : (
        localTag.description && <p className="text-zinc-500 text-sm mb-3">{localTag.description}</p>
      )}
      <div className="grid grid-cols-4 gap-2">
        {[
          { key: 'calories', label: 'Cal', color: 'text-zest', unit: '' },
          { key: 'protein', label: 'Protein', color: 'text-blue-400', unit: 'g' },
          { key: 'carbs', label: 'Carbs', color: 'text-amber-400', unit: 'g' },
          { key: 'fat', label: 'Fat', color: 'text-rose-400', unit: 'g' },
        ].map((m) => (
          <div key={m.key} className="text-center">
            <p className="text-zinc-600 text-xs mb-1">{m.label}</p>
            {editing ? (
              <input
                data-testid={`tag-${m.key}-input-${index}`}
                type="number"
                className="input-field text-center font-data"
                style={{ height: 32, fontSize: 13, padding: '0 4px' }}
                value={localTag[m.key] || 0}
                onChange={(e) => handleChange(m.key, e.target.value)}
              />
            ) : (
              <p className={`font-data font-bold text-sm ${m.color}`}>
                {localTag[m.key] || 0}{m.unit}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Aahara - Food Analysis Page
export default function Analysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(null);
  const [tags, setTags] = useState([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPhoto(id)
      .then((p) => {
        setPhoto(p);
        setTags(p.tags || []);
      })
      .catch(() => navigate('/gallery'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdateTag = (index, updated) => {
    setTags((prev) => prev.map((t, i) => (i === index ? updated : t)));
  };

  const handleDeleteTag = (index) => {
    setTags((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = () => {
    setTags((prev) => [...prev, { name: 'New Item', description: '', calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateTags(id, tags);
      setEditing(false);
    } catch {}
    setSaving(false);
  };

  const totals = tags.reduce(
    (acc, t) => ({
      calories: acc.calories + (t.calories || 0),
      protein: acc.protein + (t.protein || 0),
      carbs: acc.carbs + (t.carbs || 0),
      fat: acc.fat + (t.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  if (loading) {
    return (
      <div className="page-padding pt-12">
        <div className="skeleton h-64 w-full rounded-2xl mb-4" />
        <div className="skeleton h-8 w-40 mb-4" />
        <div className="skeleton h-24 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="page-padding pt-8" data-testid="analysis-page">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-zinc-400 text-sm mb-4" data-testid="back-button">
        <ChevronLeft size={18} /> Back
      </button>

      {photo && (
        <div className="rounded-2xl overflow-hidden mb-6">
          <img
            src={`data:image/jpeg;base64,${photo.image_data}`}
            alt="Meal"
            className="w-full aspect-video object-cover"
            data-testid="analysis-photo"
          />
        </div>
      )}

      {/* Totals Summary */}
      <div className="glass-card p-4 mb-6" data-testid="nutrition-totals">
        <p className="text-zinc-500 text-xs uppercase tracking-wider mb-3">Total Nutrition</p>
        <div className="grid grid-cols-4 gap-3 text-center">
          <div>
            <p className="font-data text-xl font-bold text-zest">{totals.calories}</p>
            <p className="text-zinc-600 text-xs">Cal</p>
          </div>
          <div>
            <p className="font-data text-xl font-bold text-blue-400">{totals.protein.toFixed(1)}</p>
            <p className="text-zinc-600 text-xs">Protein</p>
          </div>
          <div>
            <p className="font-data text-xl font-bold text-amber-400">{totals.carbs.toFixed(1)}</p>
            <p className="text-zinc-600 text-xs">Carbs</p>
          </div>
          <div>
            <p className="font-data text-xl font-bold text-rose-400">{totals.fat.toFixed(1)}</p>
            <p className="text-zinc-600 text-xs">Fat</p>
          </div>
        </div>
      </div>

      {/* Tags Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-white">Food Items ({tags.length})</h3>
        <button
          data-testid="edit-tags-button"
          onClick={editing ? handleSave : () => setEditing(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium"
          style={{ background: editing ? 'rgba(132,204,22,0.15)' : 'rgba(249,115,22,0.15)', color: editing ? '#84cc16' : '#f97316' }}
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : editing ? <Save size={14} /> : <Edit3 size={14} />}
          {editing ? 'Save' : 'Edit Tags'}
        </button>
      </div>

      {tags.map((tag, i) => (
        <TagCard key={i} tag={tag} index={i} editing={editing} onUpdate={handleUpdateTag} onDelete={handleDeleteTag} />
      ))}

      {editing && (
        <button
          data-testid="add-tag-button"
          onClick={handleAddTag}
          className="w-full glass-card p-4 flex items-center justify-center gap-2 text-zest text-sm font-medium"
        >
          <Plus size={16} /> Add Food Item
        </button>
      )}
    </div>
  );
}
