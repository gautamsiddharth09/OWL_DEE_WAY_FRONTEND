import { useEffect, useState } from 'react';
import api from '../../services/api';

const statuses = ['open', 'in_progress', 'resolved', 'closed'];

const AdminSupportPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/support')
      .then((response) => { if (active) setTickets(response.data.data.items); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const updateStatus = async (ticket, status) => {
    setError('');
    try {
      const response = await api.patch(`/admin/support/${ticket._id}`, { status });
      setTickets((current) => current.map((item) => item._id === ticket._id ? response.data.data.ticket : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6b27]">Customer care</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#211b27]">Support requests</h1>
        <p className="mt-1 text-sm text-[#817b88]">Review incoming customer requests and update their status.</p>
      </header>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-[#eceaf0] bg-white" role="status">Loading support requests…</div>
      ) : tickets.length ? (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <article key={ticket._id} className="rounded-2xl border border-[#eceaf0] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#9a6b27]">{ticket.category}</p>
                  <h2 className="mt-1 font-semibold text-[#302a37]">{ticket.subject}</h2>
                  <p className="mt-1 text-xs text-[#817b88]">{ticket.user?.name || 'Customer'} · {ticket.email} · {new Date(ticket.createdAt).toLocaleString()}</p>
                </div>
                <label className="text-xs font-semibold text-[#615b68]">
                  Status
                  <select className="ml-2 rounded-lg border border-[#e5e1e9] px-2 py-1.5 text-xs" value={ticket.status} onChange={(event) => updateStatus(ticket, event.target.value)}>
                    {statuses.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}
                  </select>
                </label>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#514a59]">{ticket.message}</p>
              {ticket.reply && <p className="mt-3 rounded-xl bg-[#f7f5f8] p-3 text-sm text-[#615b68]"><strong>Internal reply:</strong> {ticket.reply}</p>}
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-[#eceaf0] bg-white p-10 text-center text-sm text-[#817b88]">No support requests have been received.</p>
      )}
    </div>
  );
};

export default AdminSupportPage;
