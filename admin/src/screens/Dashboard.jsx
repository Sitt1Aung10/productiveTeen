import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useResource } from '../useResource';
import { Banner, BlueMark, Loading, formatWhen, roleLabel } from '../ui';

const STATS = [
  { key: 'totalUsers', label: 'Total users', hint: 'Every profile' },
  { key: 'activeUsers', label: 'Active users', hint: 'Not currently banned' },
  { key: 'totalPosts', label: 'Total posts', hint: 'Class posts' },
  { key: 'upgradedPackagesUsd', label: 'Paid upgrades', hint: 'USD collected', money: true },
  { key: 'pendingPackagesUsd', label: 'Pending upgrades', hint: 'USD not paid yet', money: true },
  { key: 'bannedPosts', label: 'Banned posts', hint: 'Posts by a banned provider' },
];

function money(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function Dashboard() {
  const { rows, error, setError, loading, load } = useResource('/users.php', 'users');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');

  const loadStats = useCallback(async () => {
    try {
      const data = await api('/stats.php');
      setStats(data.stats || null);
      setStatsError('');
    } catch (err) {
      setStatsError(err.message);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const clearExpired = async () => {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const data = await api('/unban_expired.php');
      const refreshed = await load({ silent: true });
      await loadStats();
      if (!refreshed) return;
      const count = Number(data.cleared) || 0;
      setNotice(count === 0 ? 'No expired bans to clear.' : `Cleared ${count} expired ban${count === 1 ? '' : 's'}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleVerified = async (user) => {
    setBusyId(user.id);
    setError('');
    try {
      await api('/bluemark.php', {
        method: 'POST',
        body: { user_id: user.id, action: user.verified || user.bluemark ? 'off' : 'on' },
      });
      await load({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section>
      <p className="lede">
        Profile counts, package money, and posts. Turn the verified mark on for a class provider after checking their class proof and license images.
        Bans are temporary (default 7 days) and drop off after <code>banned_until</code>.
      </p>
      {statsError ? <Banner error={statsError} /> : null}
      <div className="stats">
        {STATS.map((item) => (
          <article key={item.key} className="stat">
            <span>{item.label}</span>
            <strong>{stats ? (item.money ? money(stats[item.key]) : Number(stats[item.key] || 0).toLocaleString('en-US')) : '—'}</strong>
            <small>{item.money ? `${item.hint}` : item.hint}</small>
          </article>
        ))}
      </div>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => { load(); loadStats(); }} disabled={loading}>Refresh</button>
        <button type="button" className="btn" onClick={clearExpired} disabled={busy}>Clear expired bans</button>
      </div>
      <Banner error={error} notice={notice} />
      <Loading loading={loading} empty={!loading && !busy && !error && rows.length === 0} emptyLabel="No profiles yet." />
      {!loading && rows.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Verified</th>
                <th>Class proof and license</th>
                <th>Ban status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((user) => {
                const verified = Boolean(user.verified || user.bluemark);
                const proofs = Array.isArray(user.proof_images) ? user.proof_images : [];
                return (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{roleLabel(user.role)}</td>
                    <td>
                      {user.role === 'provider' ? (
                        <div className="actions">
                          {verified ? <BlueMark /> : <span className="muted">Off</span>}
                          <button
                            type="button"
                            className={verified ? 'btn blue' : 'btn'}
                            aria-pressed={verified}
                            disabled={busyId === user.id}
                            onClick={() => toggleVerified(user)}
                          >
                            {verified ? 'Verified off' : 'Verified on'}
                          </button>
                        </div>
                      ) : <span className="muted">—</span>}
                    </td>
                    <td>
                      {user.role === 'provider' ? (
                        <div className="proofs">
                          <span className="muted">Class proof</span>
                          {proofs.length ? (
                            <div className="thumbs">
                              {proofs.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer"><img src={url} alt="" /></a>)}
                            </div>
                          ) : <span className="muted">None</span>}
                          <span className="muted">License</span>
                          {user.license_image ? (
                            <a href={user.license_image} target="_blank" rel="noreferrer"><img className="license" src={user.license_image} alt="" /></a>
                          ) : <span className="muted">None</span>}
                        </div>
                      ) : <span className="muted">—</span>}
                    </td>
                    <td>
                      {user.banned ? (
                        <span className="pill danger">Banned until {formatWhen(user.banned_until)}</span>
                      ) : (
                        <span className="pill ok">Active</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
