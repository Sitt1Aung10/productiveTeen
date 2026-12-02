import { useState } from 'react';
import { api } from '../api';
import { useResource } from '../useResource';
import { Banner, Loading, formatWhen } from '../ui';

export default function Packages() {
  const { rows, error, setError, loading, load } = useResource('/packages.php', 'purchases');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const accept = async (row) => {
    if (!window.confirm(`Accept this ${row.package_name} payment from ${row.user_name}?`)) return;
    setBusyId(row.id);
    setNotice('');
    setError('');
    try {
      await api('/package_accept.php', { method: 'POST', body: { id: row.id } });
      const refreshed = await load({ silent: true });
      if (refreshed) setNotice('Payment accepted. This upgrade is now paid.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section>
      <p className="lede">Package upgrades still waiting for payment. Open the voucher, then Accept to mark that upgrade as paid. The verified mark stays a separate control on the dashboard.</p>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => load()} disabled={loading}>Refresh</button>
      </div>
      <Banner error={error} notice={notice} />
      <Loading loading={loading} empty={!loading && !error && rows.length === 0} emptyLabel="No pending package purchases." />
      {!loading && rows.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Class provider</th>
                <th>Package</th>
                <th>Requested</th>
                <th>Voucher</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.user_name}</td>
                  <td>{row.package_name}</td>
                  <td>{formatWhen(row.created_at)}</td>
                  <td>
                    {row.voucher_image ? (
                      <a href={row.voucher_image} target="_blank" rel="noreferrer">
                        <img className="license" src={row.voucher_image} alt="Payment voucher" />
                      </a>
                    ) : <span className="muted">None</span>}
                  </td>
                  <td>
                    <div className="actions">
                      <span className="pill">Pending</span>
                      <button type="button" className="btn primary" disabled={busyId === row.id} onClick={() => accept(row)}>
                        Accept
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
