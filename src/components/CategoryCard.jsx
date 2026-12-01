import { Link } from 'react-router-dom';

const CategoryCard = ({ to, title, subtitle, image, tone = 'beige' }) => (
  <Link
    to={to}
    className={`group relative overflow-hidden rounded-2xl ${tone === 'white' ? 'bg-white' : 'bg-beige'} shadow-card`}
  >
    <div className="flex min-h-[160px] items-end p-5 sm:min-h-[200px]">
      <div className="relative z-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold">Shop</p>
        <h3 className="text-xl font-bold text-brown">{title}</h3>
        <p className="mt-1 max-w-[14rem] text-sm text-ink/70">{subtitle}</p>
      </div>
      <img
        src={image}
        alt={title}
        className="absolute -right-4 bottom-0 h-[90%] w-1/2 object-cover transition duration-300 group-hover:scale-105"
      />
    </div>
  </Link>
);

export default CategoryCard;
