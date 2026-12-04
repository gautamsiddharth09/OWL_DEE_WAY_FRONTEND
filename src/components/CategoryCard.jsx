import { Link } from 'react-router-dom';

const CategoryCard = ({ to, title, subtitle, image, tone = 'beige' }) => (
  <Link
    to={to}
    className={`group relative overflow-hidden rounded-2xl border border-brown/10 transition duration-200 hover:-translate-y-1 hover:shadow-card ${tone === 'white' ? 'bg-white' : 'bg-beige'} shadow-soft`}
  >
    <div className="flex min-h-[160px] items-center p-5 sm:min-h-[200px]">
      <div className="relative z-10 w-[54%]">
        <h3 className="text-lg font-bold leading-tight text-brown sm:text-xl">{title}</h3>
        <p className="mt-1 text-sm text-ink/70">{subtitle}</p>
      </div>
      <div className="absolute inset-y-0 right-0 flex w-[46%] items-center justify-center p-2">
        <img src={image} alt={title} className="h-full w-full object-contain" />
      </div>
    </div>
  </Link>
);

export default CategoryCard;
