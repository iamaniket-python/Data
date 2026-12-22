import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  headers: { 'X-Requested-With': 'portfolio' },
  timeout: 70000, // a sleeping free server can take about a minute to wake
});

// On an expired session, refresh once and repeat the request.
let refreshing = null;
api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || config._retried || config.url === '/auth/login' || config.url === '/auth/refresh') throw error;
  refreshing ??= api.post('/auth/refresh').finally(() => { refreshing = null; });
  await refreshing.catch(() => { throw error; });
  return api({ ...config, _retried: true });
});

export const errorText = (error) =>
  error.response?.data?.errors?.map((e) => `${e.field}: ${e.message}`).join(', ')
  || error.response?.data?.message || 'Could not reach the server. Try again.';
