import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/users')
      .then((response) => {
        if (active) setCustomers(response.data.data.items.filter((user) => user.role === 'customer'));
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter((customer) => (
      [customer.name, customer.email, customer.customerId, customer.phone, customer.mobileNumber]
        .some((value) => String(value || '').toLowerCase().includes(term))
    ));
  }, [customers, search]);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6b27]">Admin workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#211b27]">Customer management</h1>
          <p className="mt-1 text-sm text-[#817b88]">{customers.length} registered customer{customers.length === 1 ? '' : 's'}.</p>
        </div>
        <label className="w-full sm:max-w-xs">
          <span className="sr-only">Search customers</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or customer ID" />
        </label>
      </header>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-[#eceaf0] bg-white" role="status">Loading customers…</div>
      ) : filteredCustomers.length ? (
        <div className="overflow-x-auto rounded-2xl border border-[#eceaf0] bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-[#faf9fb] text-[10px] uppercase tracking-wider text-[#96909c]">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Customer ID</th>
                <th className="px-5 py-3 font-semibold">Mobile</th>
                <th className="px-5 py-3 font-semibold">Email status</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1eff4]">
              {filteredCustomers.map((customer) => (
                <tr key={customer._id} className="text-xs text-[#514a58]">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#302a37]">{customer.name || 'Customer'}</p>
                    <p className="mt-1 text-[#817b88]">{customer.email || 'No email address'}</p>
                  </td>
                  <td className="px-5 py-4 font-medium">{customer.customerId || '—'}</td>
                  <td className="px-5 py-4">{customer.mobileNumber || customer.phone || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${customer.emailVerified ? 'bg-[#e8f6ee] text-[#328358]' : 'bg-[#fff5e4] text-[#a66e20]'}`}>
                      {customer.emailVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td className="px-5 py-4">{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-2xl border border-[#eceaf0] bg-white p-10 text-center text-sm text-[#817b88]">
          {customers.length ? 'No customers match your search.' : 'No customers have registered yet.'}
        </p>
      )}
    </div>
  );
};

export default AdminCustomersPage;
