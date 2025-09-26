// src/lib/api.ts
/**
 * Tiny fetch wrapper for the front-end.
 * - Reads base URL from VITE_API_URL (defaults to http://localhost:4000)
 * - JSON in/out with helpful errors
 * - Use:  api.get('/messages');  api.post('/messages', { body: {...} })
 */

const BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000';

type ReqInit = Omit<RequestInit, 'body'> & { body?: any };

async function request(path: string, init: ReqInit = {}) {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  const body =
    init.body instanceof FormData
      ? init.body
      : init.body !== undefined
      ? JSON.stringify(init.body)
      : undefined;

  const res = await fetch(url, {
    method: init.method || (init.body ? 'POST' : 'GET'),
    credentials: 'include', // keep cookies if you add sessions later
    ...init,
    headers,
    body,
  });

  const text = await res.text();
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson && text ? JSON.parse(text) : text;

  if (!res.ok) {
    const err = new Error(
      typeof data === 'object' && data?.error ? data.error : `HTTP ${res.status}`
    ) as Error & { status?: number; data?: any };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  base: BASE,
  get: <T = any>(path: string, init?: ReqInit) => request(path, { ...init, method: 'GET' }) as Promise<T>,
  post: <T = any>(path: string, init?: ReqInit) => request(path, { ...init, method: 'POST' }) as Promise<T>,
  put:  <T = any>(path: string, init?: ReqInit) => request(path, { ...init, method: 'PUT'  }) as Promise<T>,
  del:  <T = any>(path: string, init?: ReqInit) => request(path, { ...init, method: 'DELETE' }) as Promise<T>,

  // Convenience endpoints you already exposed on the server:
  auth: {
    login: (email: string, password: string) => api.post('/auth/login', { body: { email, password } }),
    forgot: (email: string) => api.post('/auth/forgot', { body: { email } }),
    reset: (token: string, newPassword: string) => api.post('/auth/reset', { body: { token, newPassword } }),
  },
  messages: {
    list: (contact_id?: string) =>
      api.get('/messages' + (contact_id ? `?contact_id=${encodeURIComponent(contact_id)}` : '')),
    send: (payload: { contact_id?: string; user_id?: string; channel?: 'email'|'sms'|'call'; subject?: string; body: string; }) =>
      api.post('/messages', { body: payload }),
  },
  contacts: {
    list: () => api.get('/contacts'),
    upsert: (contact: {
      id?: string; full_name: string; email?: string|null; phone?: string|null;
      role?: string|null; tags?: string[]; preferred_comm?: string|null; stage?: string|null;
    }) => api.post('/contacts/upsert', { body: contact }),
    addDocument: (doc: { contact_id: string; file_name: string; description?: string|null; mime_type?: string|null; stored_path?: string|null }) =>
      api.post('/contacts/documents', { body: doc }),
    documents: (contactId: string) => api.get(`/contacts/${contactId}/documents`),
  },
  calendar: {
    list: (from?: string, to?: string) => {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      const q = qs.toString();
      return api.get('/calendar' + (q ? `?${q}` : ''));
    },
    create: (event: { title: string; starts_at: string; ends_at?: string; location?: string; meta?: Record<string, any> }) =>
      api.post('/calendar', { body: event }),
    update: (event: { id: number; title?: string; starts_at?: string; ends_at?: string; location?: string; meta?: Record<string, any> }) =>
      api.put('/calendar', { body: event }),
    remove: (id: number) => api.del(`/calendar/${id}`),
  },
};

export default api;
