import { useEffect, useState } from 'react';
import { api } from '../api';
import { useResource } from '../useResource';
import { Banner, Loading } from '../ui';

export default function Regions() {
  const { rows, error, setError, loading, load } = useResource('/regions.php', 'regions');
  const [regionName, setRegionName] = useState('');
  const [stateName, setStateName] = useState('');
  const [regionId, setRegionId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!regionId && rows[0]) setRegionId(String(rows[0].id));
  }, [regionId, rows]);

  const mutate = async (path, body, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return false;
    setBusy(true);
    setError('');
    try {
      await api(path, { method: 'POST', body });
      await load({ silent: true });
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const addRegion = async (event) => {
    event.preventDefault();
    const ok = await mutate('/regions.php', { name: regionName.trim() });
    if (ok) setRegionName('');
  };

  const addState = async (event) => {
    event.preventDefault();
    const ok = await mutate('/states.php', { region_id: Number(regionId), name: stateName.trim() });
    if (ok) setStateName('');
  };

  return (
    <section>
      <p className="lede">
        Regions, and the states that belong to each region. Class providers choose a region and then a state when they post a class.
        A region cannot be deleted while it still has states (<code>ON DELETE RESTRICT</code>).
      </p>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => load()} disabled={loading}>Refresh</button>
      </div>
      <Banner error={error} />
      <Loading loading={loading} empty={!loading && !busy && !error && rows.length === 0} emptyLabel="No regions yet. Add one so class providers can pick a location." />
      <div className="panel">
        {rows.length > 0 ? <div className="card">
          {rows.map((region) => (
            <article key={region.id} className="region">
              <div className="region-head">
                <h2>{region.name}</h2>
                <button
                  type="button"
                  className="btn danger"
                  disabled={busy}
                  onClick={() => mutate('/regions_delete.php', { id: region.id }, `Delete region “${region.name}”? States must be removed first.`)}
                >
                  Delete region
                </button>
              </div>
              {(region.states || []).length === 0 ? <p className="snippet">No states in this region yet.</p> : (
                <ul className="states">
                  {region.states.map((state) => (
                    <li key={state.id}>
                      <span>{state.name}</span>
                      <button
                        type="button"
                        className="btn danger"
                        disabled={busy}
                        onClick={() => mutate('/states_delete.php', { id: state.id }, `Delete state “${state.name}”?`)}
                      >
                        Delete state
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div> : null}
        <div className="stack">
          <form className="card stack" onSubmit={addRegion}>
            <h2>Add region</h2>
            <label htmlFor="region-name">Region name</label>
            <input id="region-name" value={regionName} onChange={(event) => setRegionName(event.target.value)} placeholder="ရန်ကုန်တိုင်း" maxLength={120} required />
            <button type="submit" className="btn primary" disabled={busy || !regionName.trim()}>Create region</button>
          </form>
          <form className="card stack" onSubmit={addState}>
            <h2>Add state</h2>
            <label htmlFor="state-region">Region</label>
            <select id="state-region" value={regionId} onChange={(event) => setRegionId(event.target.value)} required disabled={rows.length === 0}>
              {rows.length === 0 ? <option value="">No regions yet</option> : null}
              {rows.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}
            </select>
            <label htmlFor="state-name">State name</label>
            <input id="state-name" value={stateName} onChange={(event) => setStateName(event.target.value)} placeholder="ကမာရွတ်" maxLength={120} required />
            <button type="submit" className="btn primary" disabled={busy || !stateName.trim() || !regionId}>Create state</button>
          </form>
        </div>
      </div>
    </section>
  );
}
