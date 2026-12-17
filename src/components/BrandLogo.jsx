import { Link } from 'react-router-dom';

const BrandLogo = ({ compact = false, small = false }) => (
  <Link to="/" className="flex items-center gap-2">
   <img
  src="/logo.jpeg"
  alt="OWL DEE WAY"
  className={`${compact ? 'h-9 w-9' : 'h-11 w-11'} rounded-full object-cover`}
/>
    <span className={compact ? 'hidden' : 'hidden sm:block'}>
      <span className={`block font-body ${small ? 'text-base' : 'text-lg'} font-bold leading-none text-brown`}>OWL DEE WAY</span>
      <span className={`${small ? 'text-[10px] tracking-[0.12em]' : 'text-[11px] tracking-[0.16em]'} font-semibold uppercase text-gold`}>Same Day Delivery</span>
    </span>
  </Link>
);

export default BrandLogo;
