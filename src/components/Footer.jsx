import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';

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
          <Link to="/category/food">Food & Bakery</Link>
          <Link to="/category/gadgets">Gadgets & Electronics</Link>
          <Link to="/category/interior">Interior & Home</Link>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Company</h4>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/support">Customer Support</Link>
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Help</h4>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms and Conditions</Link>
          <p className="flex items-center gap-2"><Phone size={14} /> +91  88063 04371</p>
          <p className="flex items-center gap-2"><Mail size={14} /> hello@owldeeway.com</p>
          <p className="flex items-center gap-2"><Instagram size={14} /> @owldeeway</p>
        </div>
      </div>
    </div>
    <div className="border-t border-white/10 py-4 text-center text-xs text-beige">
      © {new Date().getFullYear()} OWL DEE WAY. All rights reserved.
    </div>
  </footer>
);

export default Footer;
