import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Clock3, Mail, MapPin, MessageCircle, PackageCheck, Phone, ShieldCheck, Store, Truck } from 'lucide-react';
import api from '../services/api';

export const AboutPage = () => (
  <div className="container-pad max-w-6xl py-10 md:py-16">
    <section className="overflow-hidden rounded-3xl bg-brown px-6 py-10 text-cream sm:px-10 md:py-14">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold">Local shops. Closer to home.</p>
      <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight text-cream sm:text-5xl">
        Your neighbourhood, delivered with care.
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-beige sm:text-base">
        OWL DEE WAY brings Patna customers and neighbourhood businesses together in one easy place.
        Discover local favourites and shop from nearby sellers, all from your phone.
      </p>
      <Link to="/category/food" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-ink transition hover:bg-[#e09c10]">
        Explore local shops <ArrowRight size={17} />
      </Link>
    </section>

    <section className="mt-12 grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">About us</p>
        <h2 className="mt-2 text-2xl font-bold">A simpler way to shop local</h2>
        <p className="mt-4 leading-7 text-ink/75">
          We believe great shops are already part of every neighbourhood. Our marketplace helps
          people find nearby bakeries, gadget stores and home shops, while giving local sellers a
          convenient way to reach more customers.
        </p>
        <p className="mt-3 leading-7 text-ink/75">
          Browse what is available around you, choose a local seller, and place your order online.
          Delivery options and timing depend on the shop and your location.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { icon: Store, title: 'Neighbourhood sellers', text: 'Discover shops and products close to you.' },
          { icon: PackageCheck, title: 'Easy ordering', text: 'Explore, choose and place orders in one place.' },
          { icon: Truck, title: 'Local delivery', text: 'Delivery availability depends on each shop and area.' },
          { icon: ShieldCheck, title: 'Here to help', text: 'Our support team is ready when you need us.' },
        ].map(({ icon: Icon, title, text }) => (
          <article key={title} className="card p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-beige text-brown"><Icon size={20} /></span>
            <h3 className="mt-4 text-base font-bold">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-ink/65">{text}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="mt-12 flex flex-col gap-4 rounded-2xl border border-beige bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-bold">Need a hand?</h2>
        <p className="mt-1 text-sm text-ink/65">Our customer support team can help with orders and account questions.</p>
      </div>
      <Link to="/support" className="btn-primary shrink-0">Contact support <ArrowRight size={16} /></Link>
    </section>
  </div>
);

export const ContactPage = () => (
  <div className="container-pad max-w-6xl py-10 md:py-16">
    <section className="max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">We are here to help</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Get in touch</h1>
      <p className="mt-3 leading-7 text-ink/70">
        Have a question about OWL DEE WAY, a local shop, or an order? Choose the contact option that works best for you.
      </p>
    </section>
    <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <a href="tel:+918806304371" className="card group p-6 transition hover:-translate-y-1 hover:shadow-lg">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-beige text-brown"><Phone size={22} /></span>
        <h2 className="mt-5 text-lg font-bold">Call us</h2>
        <p className="mt-1 text-sm text-ink/65">Speak with our team</p>
        <p className="mt-3 font-semibold text-brown">+91 88063 04371</p>
      </a>
      <a href="https://wa.me/918806304371" target="_blank" rel="noreferrer" className="card group p-6 transition hover:-translate-y-1 hover:shadow-lg">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f5e9] text-[#258342]"><MessageCircle size={22} /></span>
        <h2 className="mt-5 text-lg font-bold">WhatsApp</h2>
        <p className="mt-1 text-sm text-ink/65">Message us directly</p>
        <p className="mt-3 font-semibold text-brown">+91 88063 04371</p>
      </a>
      <a href="mailto:hello@owldeeway.com" className="card group p-6 transition hover:-translate-y-1 hover:shadow-lg">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-beige text-brown"><Mail size={22} /></span>
        <h2 className="mt-5 text-lg font-bold">Email</h2>
        <p className="mt-1 text-sm text-ink/65">Send us a message anytime</p>
        <p className="mt-3 break-all font-semibold text-brown">hello@owldeeway.com</p>
      </a>
    </section>
    <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-beige bg-white p-6 sm:flex-row sm:items-center">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-beige text-brown"><MapPin size={22} /></span>
      <div>
        <h2 className="font-bold">Serving, Bihar</h2>
        <p className="mt-1 text-sm text-ink/65">We connect customers with local shops across the city.</p>
      </div>
      <Link to="/support" className="sm:ml-auto sm:shrink-0 text-sm font-semibold text-brown hover:text-gold">Visit customer support <ArrowRight className="ml-1 inline" size={16} /></Link>
    </section>
  </div>
);

export const SupportPage = () => {
  const user = useSelector((state) => state.auth.user);
  const [form, setForm] = useState({ subject: '', message: '', category: 'order', email: user?.email || '' });
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitRequest = async (event) => {
    event.preventDefault();
    setLoading(true);
    setResult('');
    setError('');
    try {
      const res = await api.post('/support', form);
      setResult(res.data.message || 'Your request was emailed to our support team.');
      setForm((current) => ({ ...current, subject: '', message: '', category: 'order' }));
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-pad max-w-6xl py-10 md:py-16">
      <section className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Customer care</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">How can we help?</h1>
        <p className="mt-3 leading-7 text-ink/70">
          Send your question to our support team. We will use the email address below if we need to follow up.
        </p>
      </section>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="card p-5 sm:p-7">
          {!user ? (
            <div className="rounded-2xl border border-beige bg-cream p-6">
              <h2 className="text-lg font-bold">Sign in to contact support</h2>
              <p className="mt-2 text-sm leading-6 text-ink/70">Your support request is linked to your account so our team can help with your orders.</p>
              <Link to="/login?next=%2Fsupport" className="btn-primary mt-5">Sign in to continue <ArrowRight size={16} /></Link>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={submitRequest}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-ink">
                  Name
                  <input className="mt-2" value={user.name} readOnly aria-readonly="true" />
                </label>
                <label className="block text-sm font-semibold text-ink">
                  Reply email
                  <input
                    className="mt-2"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    placeholder="you@example.com"
                  />
                </label>
              </div>
              <label className="block text-sm font-semibold text-ink">
                What do you need help with?
                <select className="mt-2" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  <option value="order">An order</option>
                  <option value="payment">Payment</option>
                  <option value="delivery">Delivery</option>
                  <option value="seller">Seller or shop</option>
                  <option value="account">My account</option>
                  <option value="other">Something else</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-ink">
                Subject
                <input
                  className="mt-2"
                  required
                  maxLength={120}
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                  placeholder="A short summary"
                />
              </label>
              <label className="block text-sm font-semibold text-ink">
                Message
                <textarea
                  className="mt-2"
                  required
                  maxLength={5000}
                  rows="6"
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  placeholder="Tell us what happened and how we can help."
                />
              </label>
              {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
              {result && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800" role="status">{result}</p>}
              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={loading}>
                {loading ? 'Sending your request…' : 'Email customer support'} {!loading && <ArrowRight size={16} />}
              </button>
              <p className="text-xs text-ink/55">Your request is emailed securely to our support team.</p>
            </form>
          )}
        </section>
        <aside className="space-y-4">
          <div className="rounded-2xl bg-brown p-6 text-cream">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-gold"><Clock3 size={21} /></span>
            <h2 className="mt-4 text-lg font-bold text-cream">We are here to help</h2>
            <p className="mt-2 text-sm leading-6 text-beige">Include your order details when relevant so our team can look into your request.</p>
          </div>
          <div className="card p-5">
            <h2 className="font-bold">Prefer another way?</h2>
            <a href="mailto:hello@owldeeway.com" className="mt-3 flex items-center gap-2 text-sm font-medium text-brown hover:text-gold"><Mail size={17} /> hello@owldeeway.com</a>
            <a href="tel:+918806304371" className="mt-3 flex items-center gap-2 text-sm font-medium text-brown hover:text-gold"><Phone size={17} /> +91 88063 04371</a>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const PrivacyPage = () => (
  <div className="container-pad max-w-3xl py-12">
    <h1>Privacy Policy</h1>
    <p className="mt-4">We store mobile numbers, delivery addresses and order history only to fulfil local orders. Location is used to show nearby shops.</p>
  </div>
);

export const TermsPage = () => (
  <div className="container-pad max-w-3xl py-12">
    <h1>Terms and Conditions</h1>
    <p className="mt-4">Delivery times depend on seller readiness, distance and product type. OWL DEE WAY does not promise instant delivery for every SKU.</p>
  </div>
);
