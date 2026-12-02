import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { pushToast } from '../store/uiSlice';
import { inr } from '../utils/format';

const CustomRequestPage = () => {
  const [form, setForm] = useState({ category: 'food', title: '', description: '', area: 'Boring Road' });
  const [items, setItems] = useState([]);
  const dispatch = useDispatch();

  const load = () => api.get('/requests/mine').then((res) => setItems(res.data.data.items));
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container-pad grid gap-8 py-8 lg:grid-cols-2">
      <form
        className="card space-y-3 p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          await api.post('/requests', form);
          dispatch(pushToast({ type: 'success', message: 'Your request was submitted successfully' }));
          setForm({ ...form, title: '', description: '' });
          load();
        }}
      >
        <h1 className="text-2xl">Custom request</h1>
        <p className="text-sm text-ink/70">Example: I need a customized birthday cake for 20 people.</p>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="food">Food & Bakery</option>
          <option value="gadgets">Gadgets</option>
          <option value="interior">Interior</option>
        </select>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea rows="4" placeholder="Describe what you need" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <button className="btn-primary">Submit request</button>
      </form>
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item._id} className="card p-4">
            <h3>{item.title}</h3>
            <p className="text-sm text-ink/70">{item.description}</p>
            {item.quotes?.map((quote, index) => (
              <p key={index} className="mt-2 text-sm text-leaf">Quote: {inr(quote.price)} — {quote.note}</p>
            ))}
          </article>
        ))}
      </div>
    </div>
  );
};

export default CustomRequestPage;
