import { Link } from 'react-router-dom';

const BrandLogo = ({ compact = false }) => (
  <Link to="/" className="flex items-center gap-2">
   <img
  src="/logo.jpeg"
  alt="OWL DEE WAY"
  className={`${compact ? 'h-12 w-12' : 'h-14 w-14'} rounded-full object-cover`}
/>
    <span className={compact ? 'hidden' : 'hidden sm:block'}>
      <span className="block font-heading text-lg font-bold leading-none text-brown">OWL DEE WAY</span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">Same Day Delivery</span>
    </span>
  </Link>
);

export default BrandLogo;
