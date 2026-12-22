import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, error: null, loading: true }));
    api.get(path, { signal: controller.signal })
      .then((res) => setState({ data: res.data.data, error: null, loading: false }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [path, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
