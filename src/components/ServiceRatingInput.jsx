import { Star } from 'lucide-react';

const ServiceRatingInput = ({ label, value, onChange }) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <span className="text-sm font-medium">{label}</span>
    <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((score) => (
        <button
          key={score}
          type="button"
          role="radio"
          aria-checked={value === score}
          aria-label={`${score} out of 5 for ${label}`}
          onClick={() => onChange(score)}
          className="rounded p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        >
          <Star
            size={20}
            className={score <= value ? 'fill-gold text-gold' : 'text-ink/25'}
          />
        </button>
      ))}
      <span className="ml-1 min-w-8 text-xs text-ink/60">{value}/5</span>
    </div>
  </div>
);

export default ServiceRatingInput;
