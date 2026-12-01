const EmptyState = ({ title, text, action }) => (
  <div className="card mx-auto max-w-md p-8 text-center">
    <h3 className="text-lg">{title}</h3>
    <p className="mt-2 text-sm text-ink/70">{text}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
