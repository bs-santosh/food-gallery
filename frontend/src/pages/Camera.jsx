import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Camera, ImagePlus, Upload, X, Loader2 } from 'lucide-react';

export default function CameraPage() {
  const [preview, setPreview] = useState(null);
  const [base64Data, setBase64Data] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const navigate = useNavigate();

  const handleFile = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      const full = reader.result;
      setPreview(full);
      setBase64Data(full.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!base64Data) return;
    setUploading(true);
    setError('');
    try {
      const result = await api.uploadPhoto(base64Data);
      const analysisResult = await api.analyzePhoto(result.photo_id);
      navigate(`/analysis/${result.photo_id}`);
    } catch (err) {
      setError(err.message);
      setUploading(false);
    }
  };

  const clearPhoto = () => {
    setPreview(null);
    setBase64Data(null);
    setError('');
  };

  return (
    <div className="page-padding pt-12" data-testid="camera-page">
      <h1 className="text-2xl font-bold font-heading text-white mb-2">Scan Meal</h1>
      <p className="text-zinc-500 text-sm mb-8">Take a photo or upload from your gallery</p>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-berry/10 border border-berry/20 text-berry text-sm" data-testid="camera-error">
          {error}
        </div>
      )}

      {!preview ? (
        <div className="flex flex-col gap-4">
          <button
            data-testid="take-photo-button"
            onClick={() => cameraRef.current?.click()}
            className="glass-card p-8 flex flex-col items-center gap-4 transition-all active:scale-[0.98]"
          >
            <div className="w-20 h-20 rounded-full bg-zest/10 flex items-center justify-center">
              <Camera size={36} className="text-zest" />
            </div>
            <div className="text-center">
              <p className="text-white font-heading font-semibold text-lg">Take Photo</p>
              <p className="text-zinc-500 text-sm mt-1">Use your camera to capture your meal</p>
            </div>
          </button>

          <button
            data-testid="upload-photo-button"
            onClick={() => galleryRef.current?.click()}
            className="glass-card p-8 flex flex-col items-center gap-4 transition-all active:scale-[0.98]"
          >
            <div className="w-20 h-20 rounded-full bg-vitality/10 flex items-center justify-center">
              <ImagePlus size={36} className="text-vitality" />
            </div>
            <div className="text-center">
              <p className="text-white font-heading font-semibold text-lg">Upload from Gallery</p>
              <p className="text-zinc-500 text-sm mt-1">Choose an existing photo from your device</p>
            </div>
          </button>

          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
          <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
        </div>
      ) : (
        <div className="flex flex-col gap-4" style={{ animation: 'scaleIn 0.3s ease' }}>
          <div className="relative rounded-2xl overflow-hidden">
            <img src={preview} alt="Meal preview" className="w-full aspect-square object-cover" data-testid="photo-preview" />
            <button
              data-testid="clear-photo-button"
              onClick={clearPhoto}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center"
            >
              <X size={18} className="text-white" />
            </button>
          </div>

          <button data-testid="analyze-button" onClick={handleUpload} className="btn-primary flex items-center justify-center gap-2" disabled={uploading}>
            {uploading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Upload size={20} />
                Upload & Analyze
              </>
            )}
          </button>

          <button data-testid="retake-button" onClick={clearPhoto} className="btn-secondary" disabled={uploading}>
            Retake Photo
          </button>
        </div>
      )}
    </div>
  );
}
