import { useState } from 'react';
import api from '../services/api';

export const AboutPage = () => (
  <div className="container-pad max-w-3xl py-12">
    <h1>About OWL DEE WAY</h1>
    <p className="mt-4 text-ink/80">
      OWL DEE WAY is a hyperlocal marketplace for Patna. We connect customers with nearby bakeries, gadget shops and furniture stores — shortening the path from shop to door.
    </p>
  </div>
);

export const ContactPage = () => (
  <div className="container-pad max-w-3xl py-12">
    <h1>Contact</h1>
    <p className="mt-4">WhatsApp support: +91 1800 123 8899</p>
    <p>Email: hello@owldeeway.com</p>
    <p>HQ: Boring Road, Patna</p>
  </div>
);

export const SupportPage = () => {
  const [form, setForm] = useState({ subject: '', message: '', category: 'order' });
  const [result, setResult] = useState('');
  return (
    <div className="container-pad max-w-3xl py-12">
      <h1>Customer support</h1>
      <p className="mt-2 text-ink/70">Typical first response: under 2 hours during shop hours.</p>
      <form
        className="card mt-6 space-y-3 p-5"
        onSubmit={async (event) => {
          event.preventDefault();
          const res = await api.post('/support', form);
          setResult(res.data.message);
          setForm({ subject: '', message: '', category: 'order' });
        }}
      >
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="order">Order</option>
          <option value="payment">Payment</option>
          <option value="delivery">Delivery</option>
          <option value="seller">Seller</option>
          <option value="account">Account</option>
          <option value="other">Other</option>
        </select>
        <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject" />
        <textarea required rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe the issue" />
        <button className="btn-primary">Submit ticket</button>
        {result && <p className="text-sm text-leaf">{result}</p>}
      </form>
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
