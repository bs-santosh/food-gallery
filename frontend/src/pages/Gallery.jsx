import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Trash2, Eye, Loader2 } from 'lucide-react';

// Aahara Photo Gallery
export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.getPhotos()
      .then(setPhotos)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (e, photoId) => {
    e.stopPropagation();
    setDeletingId(photoId);
    try {
      await api.deletePhoto(photoId);
      setPhotos((prev) => prev.filter((p) => p.photo_id !== photoId));
    } catch {}
    setDeletingId(null);
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="page-padding pt-12">
        <div className="skeleton h-8 w-32 mb-6" />
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton aspect-square rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="page-padding pt-12" data-testid="gallery-page">
      <h1 className="text-2xl font-bold font-heading text-white mb-2">Photo Gallery</h1>
      <p className="text-zinc-500 text-sm mb-6">{photos.length} meal{photos.length !== 1 ? 's' : ''} captured</p>

      {photos.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <p className="text-zinc-500">No photos yet. Scan your first meal!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {photos.map((photo) => (
            <button
              key={photo.photo_id}
              data-testid={`gallery-photo-${photo.photo_id}`}
              onClick={() => navigate(`/analysis/${photo.photo_id}`)}
              className="rounded-2xl overflow-hidden relative aspect-square group"
              style={{ background: '#18181b' }}
            >
              <img src={`data:image/jpeg;base64,${photo.image_data}`} alt="Meal" className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)' }} />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-xs text-zinc-400">{formatDate(photo.created_at)}</p>
                {photo.analyzed && (
                  <p className="font-data text-sm font-bold text-white">
                    {(photo.tags || []).reduce((s, t) => s + (t.calories || 0), 0)} kcal
                  </p>
                )}
              </div>
              {!photo.analyzed && (
                <div className="absolute top-2 left-2 px-2 py-1 rounded-full bg-zest/20 text-zest text-xs font-medium">
                  Unanalyzed
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-1">
                <button
                  data-testid={`delete-photo-${photo.photo_id}`}
                  onClick={(e) => handleDelete(e, photo.photo_id)}
                  className="w-7 h-7 rounded-full bg-black/60 flex items-center justify-center"
                >
                  {deletingId === photo.photo_id ? (
                    <Loader2 size={12} className="animate-spin text-white" />
                  ) : (
                    <Trash2 size={12} className="text-berry" />
                  )}
                </button>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
