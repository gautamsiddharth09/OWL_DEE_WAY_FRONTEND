import { Link } from 'react-router-dom';
import { Banknote, Instagram, Mail, MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { createWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

const footerLinkClass = 'transition-colors hover:text-gold hover:underline hover:underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

const Footer = () => (
  <footer className="mt-12 bg-brown text-cream">
    <div className="container-pad grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <div className="brightness-200 grayscale-0">
          <BrandLogo />
        </div>
        <p className="mt-3 text-sm text-beige">Your local marketplace. Everything you need. Same day delivery.</p>
        <div className="mt-4 flex gap-2">
          <a
            href="https://www.instagram.com/owldeeway/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="OWL DEE WAY on Instagram"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-beige transition hover:border-gold hover:bg-white/10 hover:text-gold"
          >
            <Instagram size={16} aria-hidden="true" />
          </a>
          <a
            href={createWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with OWL DEE WAY on WhatsApp"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-beige transition hover:border-gold hover:bg-white/10 hover:text-gold"
          >
            <MessageCircle size={16} aria-hidden="true" />
          </a>
        </div>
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
          <a href="tel:+918806304371" className="flex items-center gap-2 transition-colors hover:text-gold">
            <Phone size={14} /> +91 88063 04371
          </a>
          <a href="mailto:hello@owldeeway.com" className="flex items-center gap-2 transition-colors hover:text-gold">
            <Mail size={14} /> hello@owldeeway.com
          </a>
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
