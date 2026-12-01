import { BellRing, CheckCircle2, CircleAlert } from 'lucide-react';
import { useAdminFcm } from '../../contexts/AdminFcmContext';

const StatusRow = ({ label, value, ready }) => (
  <div className="flex items-center justify-between gap-4 border-b border-[#f0eef3] py-3 last:border-0">
    <span className="text-sm text-[#615b68]">{label}</span>
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${ready ? 'text-emerald-700' : 'text-[#817b88]'}`}>
      {ready ? <CheckCircle2 size={15} /> : <CircleAlert size={15} />}
      {value}
    </span>
  </div>
);

const AdminFcmSettingsPage = () => {
  const {
    permission,
    supported,
    configured,
    registered,
    deviceCount,
    busy,
    error,
    message,
    enable,
    disable,
    clearMessages,
  } = useAdminFcm();

  const permissionLabel = permission === 'granted'
    ? 'Allowed'
    : permission === 'denied'
      ? 'Blocked in browser'
      : permission === 'default'
        ? 'Not requested'
        : 'Unsupported';

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="rounded-2xl bg-[#211b27] p-6 text-white shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#efb840] text-[#211b27]">
            <BellRing size={23} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#efb840]">Admin settings</p>
            <h1 className="mt-1 font-heading text-2xl font-semibold">Push notifications</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
              Receive new-order, cancellation, return, and refund alerts on this browser, including when it is in the background.
            </p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[#eceaf0] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-heading text-lg font-semibold text-[#211b27]">Registration status</h2>
        <div className="mt-3">
          <StatusRow label="Firebase configuration" value={configured ? 'Ready' : 'Not configured'} ready={configured} />
          <StatusRow label="Browser support" value={supported ? 'Supported' : 'Not available'} ready={supported} />
          <StatusRow label="Notification permission" value={permissionLabel} ready={permission === 'granted'} />
          <StatusRow label="This device" value={registered ? 'Registered' : 'Not registered'} ready={registered} />
          <StatusRow label="Registered admin devices" value={String(deviceCount)} ready={deviceCount > 0} />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {registered ? (
            <button type="button" className="btn-outline" onClick={disable} disabled={busy}>
              {busy ? 'Please wait…' : 'Disable on this device'}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={enable}
              disabled={busy || !supported || !configured}
            >
              {busy ? 'Please wait…' : 'Enable notifications'}
            </button>
          )}
          {(error || message) && (
            <button type="button" className="text-sm font-semibold text-[#726b79] underline" onClick={clearMessages}>
              Clear message
            </button>
          )}
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
        {!configured && (
          <p className="mt-4 text-xs leading-5 text-[#817b88]">
            Set all Firebase web values, including the Web Push VAPID public key, in the frontend environment and Firebase Admin credentials in the backend environment, then restart both services.
          </p>
        )}
      </section>

      <p className="px-1 text-xs leading-5 text-[#817b88]">
        Production notifications require HTTPS and an Android device using Chrome. Browser permission is managed in Chrome settings; this control unregisters the current device from FCM.
      </p>
    </div>
  );
};

export default AdminFcmSettingsPage;
