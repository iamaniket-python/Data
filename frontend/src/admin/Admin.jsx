import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { api, errorText } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { profileFields, resources, toPayload } from './fields.js';

function Login({ onDone }) {
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      await api.post('/auth/login', Object.fromEntries(new FormData(e.target)));
      onDone();
    } catch (err) { setError(errorText(err)); }
  }
  return (
    <form onSubmit={submit} className="wrap max-w-sm space-y-4 py-20">
      <h1 className="heading">Admin login</h1>
      <label className="block">Email<input name="email" type="email" required autoComplete="username" className="field" /></label>
      <label className="block">Password<input name="password" type="password" required autoComplete="current-password" className="field" /></label>
      <button className="btn btn-primary">Log in</button>
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </form>
  );
}

function Editor({ fields, initial, onSave, onCancel }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(({ name, type }) => {
    const v = initial[name];
    return [name, type === 'lines' ? (v ?? []).join('\n') : type === 'categories' ? v ?? [] : v ?? ''];
  })));
  const [message, setMessage] = useState('');
  const categories = useApi('/skill-categories');
  const set = (name, value) => setValues((old) => ({ ...old, [name]: value }));

  async function submit(e) {
    e.preventDefault();
    try {
      await onSave(toPayload(fields, values));
      setMessage('Saved');
    } catch (err) { setMessage(errorText(err)); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {fields.map(({ name, label, type, required }) => {
        const common = { className: 'field', required, value: values[name], onChange: (e) => set(name, e.target.value) };
        if (type === 'checkbox') return <label key={name} className="flex gap-2"><input type="checkbox" checked={Boolean(values[name])} onChange={(e) => set(name, e.target.checked)} />{label}</label>;
        if (type === 'categories') return (
          <fieldset key={name}><legend>{label}</legend>
            {['FULL_STACK', 'BACKEND', 'FRONTEND', 'AI'].map((c) => (
              <label key={c} className="mr-4 inline-flex gap-1"><input type="checkbox" checked={values[name].includes(c)}
                onChange={(e) => set(name, e.target.checked ? [...values[name], c] : values[name].filter((x) => x !== c))} />{c}</label>
            ))}
          </fieldset>);
        return (
          <label key={name} className="block">{label}
            {type === 'textarea' || type === 'lines' ? <textarea rows={4} {...common} />
              : type === 'category' ? <select {...common}><option value="">Choose a category</option>{categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              : <input type={type} {...common} />}
          </label>
        );
      })}
      <div className="flex gap-3">
        <button className="btn btn-primary">Save</button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Close</button>}
      </div>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

function FileInput({ label, path, accept }) {
  const [message, setMessage] = useState('');
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    setMessage('Uploading…');
    try { await api.post(path, body); setMessage('Uploaded'); }
    catch (err) { setMessage(errorText(err)); }
    e.target.value = '';
  }
  return <label className="block">{label}<input type="file" accept={accept} onChange={upload} className="field" /><span role="status">{message}</span></label>;
}

function Resource({ name }) {
  const { title, label, fields } = resources[name];
  const { data, error, retry } = useApi(`/${name}?limit=100`);
  const [editing, setEditing] = useState(null);
  const [problem, setProblem] = useState('');

  async function save(body) {
    const res = editing.id ? await api.put(`/${name}/${editing.id}`, body) : await api.post(`/${name}`, body);
    setEditing(res.data.data);
    retry();
  }
  async function remove(item) {
    if (!window.confirm(`Delete "${item[label]}"?`)) return;
    try { await api.delete(`/${name}/${item.id}`); setEditing(null); retry(); }
    catch (err) { setProblem(errorText(err)); }
  }

  return (
    <div className="space-y-4">
      <h2 className="heading">{title}</h2>
      {(error || problem) && <p role="alert" className="text-red-600">{problem || errorText(error)}</p>}
      <button className="btn btn-ghost" onClick={() => setEditing({})}>Add new</button>
      {editing && (
        <>
          <Editor key={editing.id ?? 'new'} fields={fields} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
          {name === 'projects' && editing.id && <FileInput label="Thumbnail" accept="image/*" path={`/uploads/project-thumbnail/${editing.id}`} />}
        </>
      )}
      <ul className="divide-y divide-line">
        {data?.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 py-3">
            <span>{item[label]}</span>
            <span className="flex gap-4"><button onClick={() => setEditing(item)}>Edit</button><button className="text-red-600" onClick={() => remove(item)}>Delete</button></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Profile() {
  const { data } = useApi('/profile');
  if (!data) return <p>Loading…</p>;
  return (
    <div className="space-y-4">
      <h2 className="heading">Profile</h2>
      <Editor fields={profileFields} initial={data} onSave={(body) => api.put('/profile', body)} />
      <FileInput label="Profile picture (max 2 MB)" accept="image/*" path="/uploads/avatar" />
      <FileInput label="Resume PDF (max 5 MB)" accept="application/pdf" path="/uploads/resume" />
    </div>
  );
}

function Messages() {
  const [page, setPage] = useState(1);
  const { data, error, retry } = useApi(`/contact?limit=20&page=${page}`);
  const act = async (request) => {
    try { await request(); retry(); } catch (err) { window.alert(errorText(err)); }
  };
  return (
    <div className="space-y-4">
      <h2 className="heading">Messages</h2>
      {error && <p role="alert">{errorText(error)}</p>}
      {data?.length === 0 && <p>No messages on this page.</p>}
      {data?.map((m) => (
        <article key={m.id} className="rounded-lg border border-line bg-surface p-4">
          <h3 className={m.isRead ? '' : 'font-bold'}>{m.subject}{!m.isRead && ' (unread)'}</h3>
          <p className="text-sm text-muted">{m.name}, {m.email}, {new Date(m.createdAt).toLocaleString()}</p>
          <p className="my-2 whitespace-pre-line break-words">{m.message}</p>
          <div className="flex gap-4">
            <button onClick={() => act(() => api.patch(`/contact/${m.id}/read`, { isRead: !m.isRead }))}>Mark as {m.isRead ? 'unread' : 'read'}</button>
            <button className="text-red-600" onClick={() => window.confirm('Delete this message?') && act(() => api.delete(`/contact/${m.id}`))}>Delete</button>
          </div>
        </article>
      ))}
      <div className="flex gap-4"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><button disabled={(data?.length ?? 0) < 20} onClick={() => setPage(page + 1)}>Next</button></div>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const check = () => api.get('/auth/me').then((r) => setUser(r.data.data)).catch(() => setUser(null));
  useEffect(() => { check(); }, []);

  if (user === undefined) return <p className="wrap py-20">Checking your session…</p>;
  if (!user) return <Login onDone={check} />;

  const logout = async () => { await api.post('/auth/logout').catch(() => {}); setUser(null); };
  const tabs = [['', 'Profile'], ['messages', 'Messages'], ...Object.entries(resources).map(([k, v]) => [k, v.title])];
  return (
    <div className="wrap grid gap-8 py-10 md:grid-cols-[12rem_1fr]">
      <nav className="flex flex-wrap gap-3 md:flex-col">
        {tabs.map(([path, text]) => <NavLink key={text} end to={`/admin/${path}`} className={({ isActive }) => (isActive ? 'font-bold text-accent' : '')}>{text}</NavLink>)}
        <button className="text-left" onClick={logout}>Log out</button>
      </nav>
      <div className="min-w-0">
        <Routes>
          <Route index element={<Profile />} />
          <Route path="messages" element={<Messages />} />
          {Object.keys(resources).map((k) => <Route key={k} path={k} element={<Resource key={k} name={k} />} />)}
        </Routes>
      </div>
    </div>
  );
}
