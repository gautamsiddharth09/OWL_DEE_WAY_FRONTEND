import { useEffect, useState } from 'react';
import { ImagePlus, Star, X } from 'lucide-react';
import api from '../services/api';

const MAX_PHOTOS = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const OrderReviewForm = ({ orderId, item, review, onSaved }) => {
  const [rating, setRating] = useState(review?.rating || 0);
  const [comment, setComment] = useState(review?.comment || '');
  const [keptImages, setKeptImages] = useState(review?.images || []);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const addPhotos = (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (selected.some((file) => !ALLOWED_TYPES.includes(file.type))) {
      setError('Choose JPG, PNG, or WebP photos.');
      return;
    }
    if (selected.some((file) => file.size > MAX_FILE_SIZE)) {
      setError('Each photo must be 5 MB or smaller.');
      return;
    }
    if (keptImages.length + files.length + selected.length > MAX_PHOTOS) {
      setError(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    setError('');
    setFiles((current) => [...current, ...selected]);
  };

  const removePhoto = (index) => {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  };

  const submitReview = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!rating) {
      setError('Select a star rating before submitting.');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('orderId', orderId);
      formData.append('productId', String(item.product?._id || item.product));
      formData.append('rating', String(rating));
      formData.append('comment', comment.trim());
      formData.append('existingImages', JSON.stringify(keptImages));
      files.forEach((file) => formData.append('images', file));
      const response = await api.post('/reviews', formData);
      const savedReview = response.data.data.review;
      setKeptImages(savedReview.images || []);
      setFiles([]);
      onSaved(savedReview);
      setMessage('Your review has been saved.');
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="rounded-2xl border border-beige bg-white p-4 sm:p-5" onSubmit={submitReview}>
      <div className="flex items-center gap-3">
        {item.image && <img src={item.image} alt="" className="h-14 w-14 rounded-xl object-cover" />}
        <div>
          <h3 className="font-semibold text-brown">{item.name}</h3>
          <p className="text-xs text-leaf">Verified purchase</p>
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Rate this product</legend>
        <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label={`Rate ${item.name}`}>
          {[1, 2, 3, 4, 5].map((score) => (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={rating === score}
              aria-label={`${score} out of 5 stars`}
              onClick={() => setRating(score)}
              className="rounded p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            >
              <Star size={30} className={score <= rating ? 'fill-gold text-gold' : 'text-ink/25'} />
            </button>
          ))}
          {rating > 0 && <span className="ml-2 text-sm font-semibold text-brown">{rating}/5</span>}
        </div>
      </fieldset>

      <label className="mt-4 block text-sm font-semibold">
        Write about your experience
        <textarea
          className="mt-2"
          rows="4"
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="What did you like or think could be better?"
        />
      </label>

      <div className="mt-4">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-brown px-4 py-2 text-sm font-semibold text-brown hover:bg-cream">
          <ImagePlus size={18} />
          Add photos
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={addPhotos}
            disabled={keptImages.length + files.length >= MAX_PHOTOS}
          />
        </label>
        <p className="mt-1 text-xs text-ink/55">Optional · JPG, PNG or WebP · up to 5 photos, 5 MB each</p>
        {(keptImages.length > 0 || previews.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {keptImages.map((image, index) => (
              <div key={image} className="relative">
                <img src={image} alt={`Review photo ${index + 1}`} className="h-16 w-16 rounded-lg object-cover" />
                <button
                  type="button"
                  aria-label={`Remove review photo ${index + 1}`}
                  onClick={() => setKeptImages((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                  className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brown text-white"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {previews.map((preview, index) => (
              <div key={preview} className="relative">
                <img src={preview} alt={`Selected review photo ${index + 1}`} className="h-16 w-16 rounded-lg object-cover" />
                <button
                  type="button"
                  aria-label={`Remove selected photo ${index + 1}`}
                  onClick={() => removePhoto(index)}
                  className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brown text-white"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
      {message && <p className="mt-3 text-sm text-leaf" role="status">{message}</p>}
      <button type="submit" className="btn-primary mt-4" disabled={saving}>
        {saving ? 'Submitting…' : review ? 'Update review' : 'Submit review'}
      </button>
    </form>
  );
};

export default OrderReviewForm;
