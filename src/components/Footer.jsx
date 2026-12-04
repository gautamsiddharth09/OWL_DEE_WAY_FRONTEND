import { Link } from 'react-router-dom';
import { Banknote, Instagram, Mail, Phone, ShieldCheck, Truck } from 'lucide-react';
import BrandLogo from './BrandLogo';

const footerLinkClass = 'transition-colors hover:text-gold hover:underline hover:underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

const Footer = () => (
  <footer className="mt-12 bg-brown text-cream">
    <div className="container-pad grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <div className="brightness-200 grayscale-0">
          <BrandLogo />
        </div>
        <p className="mt-3 text-sm text-beige">Your local marketplace. Everything you need. Same day delivery.</p>
      </div>
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Categories</h4>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <Link className={footerLinkClass} to="/category/food">Food & Bakery</Link>
          <Link className={footerLinkClass} to="/category/gadgets">Gadgets & Electronics</Link>
          <Link className={footerLinkClass} to="/category/interior">Interior & Home</Link>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Company</h4>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <Link className={footerLinkClass} to="/about">About Us</Link>
          <Link className={footerLinkClass} to="/contact">Contact</Link>
          <Link className={footerLinkClass} to="/support">Customer Support</Link>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Help</h4>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <Link className={footerLinkClass} to="/privacy">Privacy Policy</Link>
          <Link className={footerLinkClass} to="/terms">Terms and Conditions</Link>
          <p className="flex items-center gap-2"><Phone size={14} /> +91  88063 04371</p>
          <p className="flex items-center gap-2"><Mail size={14} /> hello@owldeeway.com</p>
          <p className="flex items-center gap-2"><Instagram size={14} /> @owldeeway</p>
        </div>
      </div>
    </div>
    <div className="border-t border-white/10">
      <div className="container-pad flex flex-col gap-4 py-4 text-center text-xs text-beige sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p>© 2026 OWL DEE WAY. All rights reserved.</p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-end">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-gold" /> Secure checkout</span>
          <span className="inline-flex items-center gap-1.5"><Banknote size={15} className="text-gold" /> Cash on delivery</span>
          <span className="inline-flex items-center gap-1.5"><Truck size={15} className="text-gold" /> Same-day delivery</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
