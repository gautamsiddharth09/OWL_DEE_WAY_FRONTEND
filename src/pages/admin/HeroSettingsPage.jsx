import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import api from '../../services/api';

const MAX_HERO_IMAGES = 4;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const HeroSettingsPage = () => {
  const [slides, setSlides] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/hero');
      setSlides(response.data.data.images.map((url) => ({ url, file: null })));
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const urls = slides.map((slide) => (
      slide.file ? URL.createObjectURL(slide.file) : slide.url
    ));
    setPreviews(urls);
    return () => urls.forEach((url) => {
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    });
  }, [slides]);

  const chooseImage = (index, file) => {
    setError('');
    setMessage('');
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Each hero image must be 5 MB or smaller.');
      return;
    }
    setSlides((current) => current.map((slide, slideIndex) => (
      slideIndex === index ? { ...slide, file } : slide
    )));
  };

  const save = async () => {
    setError('');
    setMessage('');
    if (slides.length < 3 || slides.length > MAX_HERO_IMAGES) {
      setError('Keep between 3 and 4 hero images.');
      return;
    }
    if (slides.some((slide) => !slide.file && !slide.url)) {
      setError('Choose an image for every slide before saving.');
      return;
    }

    setSaving(true);
    try {
      const files = slides.filter((slide) => slide.file);
      let uploadedImages = [];
      if (files.length) {
        const formData = new FormData();
        files.forEach((slide) => formData.append('images', slide.file));
        const uploadResponse = await api.post('/admin/hero/images', formData);
        uploadedImages = uploadResponse.data.data.images;
      }

      let uploadedIndex = 0;
      const images = slides.map((slide) => (
        slide.file ? uploadedImages[uploadedIndex++] : slide.url
      ));
      const response = await api.put('/admin/hero', { images });
      setSlides(response.data.data.images.map((url) => ({ url, file: null })));
      setMessage('Homepage hero images saved.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-8 text-center text-sm text-slate-500">Loading hero images…</p>;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#927b4d]">Homepage</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-[#211b27]">Hero images</h1>
          <p className="mt-1 text-sm text-slate-500">Choose 3 or 4 images. Slides rotate automatically on the homepage.</p>
        </div>
        <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={save} disabled={saving}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
        </button>
      </header>

      {(error || message) && (
        <p role={error ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {error || message}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {slides.map((slide, index) => (
          <article key={index} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-[#211b27]">Slide {index + 1}</h2>
              {slides.length > 3 && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-700"
                  onClick={() => {
                    setSlides((current) => current.filter((_, slideIndex) => slideIndex !== index));
                    setMessage('');
                  }}
                >
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>
            {previews[index] ? (
              <img
                src={previews[index]}
                alt={`Homepage hero slide ${index + 1} preview`}
                className="h-48 w-full rounded-xl bg-slate-100 object-cover"
              />
            ) : (
              <div className="grid h-48 place-items-center rounded-xl bg-slate-100 text-sm text-slate-500">Select an image for this slide</div>
            )}
            <label className="mt-3 block text-sm font-medium text-slate-700">
              {slide.url ? 'Change image from your computer' : 'Select image from your computer'}
              <input
                className="mt-2 block w-full text-sm"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  chooseImage(index, event.target.files?.[0]);
                  event.target.value = '';
                }}
              />
            </label>
            <p className="mt-1 text-xs text-slate-500">JPG, PNG, or WebP · up to 5 MB</p>
          </article>
        ))}
      </div>

      {slides.length < MAX_HERO_IMAGES && (
        <button
          type="button"
          className="btn-outline inline-flex items-center gap-2"
          onClick={() => {
            setSlides((current) => [...current, { url: '', file: null }]);
            setMessage('');
          }}
        >
          <Plus size={16} /> Add slide
        </button>
      )}
    </div>
  );
};

export default HeroSettingsPage;
