import { Star } from 'lucide-react';

const Rating = ({ value = 0, size = 14 }) => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
    <Star size={size} className="fill-gold text-gold" />
    {Number(value || 0).toFixed(1)}
  </span>
);

export default Rating;
