import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

export function useResource(path, key) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await api(path);
      setRows(Array.isArray(data[key]) ? data[key] : []);
      return true;
    } catch (err) {
      if (!silent) setRows([]);
      setError(err.message || 'Could not load this page.');
      return false;
    } finally {
      if (!silent) setLoading(false);
    }
  }, [path, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { rows, error, setError, loading, load };
}
