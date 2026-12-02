export function roleLabel(role) {
  if (role === 'provider') return 'Class provider';
  if (role === 'student') return 'Student';
  return role || '—';
}

export function formatWhen(value) {
  if (!value) return '—';
  const parsed = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleString();
}

export function BlueMark() {
  return (
    <span className="bluemark" title="Bluemark">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="8" fill="#2F6FED" />
        <path d="M4.2 8.2 6.7 10.6 11.8 5.4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Bluemark
    </span>
  );
}

export function Banner({ error, notice }) {
  return (
    <>
      {error ? <p className="banner" role="alert">{error}</p> : null}
      {notice ? <p className="banner ok" role="status">{notice}</p> : null}
    </>
  );
}

export function Loading({ loading, empty, emptyLabel }) {
  if (loading) return <p className="status">Loading…</p>;
  if (empty) return <p className="status">{emptyLabel}</p>;
  return null;
}
