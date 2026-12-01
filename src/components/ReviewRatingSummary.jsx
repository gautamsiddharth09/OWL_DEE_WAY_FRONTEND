import Rating from './Rating';

const ReviewRatingSummary = ({ review }) => {
  const ratings = [
    ['Product quality', review.qualityRating],
    ['Seller service', review.sellerRating],
    ['Delivery service', review.deliveryRating],
  ].filter(([, value]) => Number(value) >= 1 && Number(value) <= 5);

  if (!ratings.length) return null;

  return (
    <div className="mt-3 grid gap-2 border-t border-ink/10 pt-3 sm:grid-cols-3">
      {ratings.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-2 text-xs">
          <span className="text-ink/65">{label}</span>
          <Rating value={value} size={12} />
        </div>
      ))}
    </div>
  );
};

export default ReviewRatingSummary;
