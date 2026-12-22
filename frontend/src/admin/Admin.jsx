import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { api, errorText } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { profileFields, resources, toPayload } from './fields.js';

const card = 'rounded-2xl border border-line bg-surface p-5 md:p-7';
const input = 'field mt-1.5 w-full';
const label_ = 'block text-sm font-semibold';
const smallBtn = 'rounded-lg border border-line px-3 py-1.5 text-sm font-medium transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/10 disabled:pointer-events-none disabled:opacity-40';
const dangerBtn = 'rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-600/10';
const errorBox = 'rounded-xl border border-red-600/30 bg-red-600/10 px-4 py-3 text-sm text-red-600';

function PageHead({ title, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
      {children}
    </header>
  );
}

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
    <div className="wrap flex justify-center py-20">
      <form onSubmit={submit} className="w-full max-w-sm overflow-hidden rounded-3xl border border-line bg-surface shadow-xl shadow-[#5b4bff]/10">
        <div className="bg-gradient-to-br from-[#3f2fd6] via-[#5b4bff] to-[#007f6d] px-7 py-8 text-white">
          <h1 className="text-3xl font-extrabold tracking-tight">Admin login</h1>
          <p className="mt-1 text-sm text-white/85">Manage your portfolio content.</p>
        </div>
        <div className="space-y-4 p-7">
          <label className={label_}>Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
          <label className={label_}>Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
          {error && <p role="alert" className={errorBox}>{error}</p>}
          <button className="btn btn-primary w-full justify-center">Log in</button>
        </div>
      </form>
    </div>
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
    <form onSubmit={submit} className={`${card} grid gap-5 sm:grid-cols-2`}>
      {fields.map(({ name, label, type, required }) => {
        const common = { className: input, required, value: values[name], onChange: (e) => set(name, e.target.value) };
        if (type === 'checkbox') return (
          <label key={name} className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-[#5b4bff]" checked={Boolean(values[name])} onChange={(e) => set(name, e.target.checked)} />{label}
          </label>
        );
        if (type === 'categories') return (
          <fieldset key={name} className="sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold">{label}</legend>
            <div className="flex flex-wrap gap-2">
              {['FULL_STACK', 'BACKEND', 'FRONTEND', 'AI'].map((c) => (
                <label key={c} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${values[name].includes(c) ? 'border-[#5b4bff] bg-[#5b4bff]/10' : 'border-line'}`}>
                  <input type="checkbox" className="accent-[#5b4bff]" checked={values[name].includes(c)}
                    onChange={(e) => set(name, e.target.checked ? [...values[name], c] : values[name].filter((x) => x !== c))} />{c}
                </label>
              ))}
            </div>
          </fieldset>
        );
        const long = type === 'textarea' || type === 'lines';
        return (
          <label key={name} className={`${label_} ${long ? 'sm:col-span-2' : ''}`}>{label}
            {long ? <textarea rows={4} {...common} />
              : type === 'category' ? <select {...common}><option value="">Choose a category</option>{categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              : <input type={type} {...common} />}
          </label>
        );
      })}
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5 sm:col-span-2">
        <button className="btn btn-primary">Save</button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Close</button>}
        {message && <p role="status" className="text-sm font-medium">{message}</p>}
      </div>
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
    try {await api.post(path, body, { timeout: 0 }); }
    catch (err) { setMessage(errorText(err)); }
    e.target.value = '';
  }
  return (
    <label className="block rounded-2xl border-2 border-dashed border-line p-5 text-sm font-semibold transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/5">
      {label}
      <input type="file" accept={accept} onChange={upload}
        className="mt-3 block w-full text-sm font-normal file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#5b4bff] file:px-4 file:py-2 file:font-semibold file:text-white" />
      <span role="status" className="mt-2 block font-normal">{message}</span>
    </label>
  );
}
function RemoveButton({ path, label }) {
  const [message, setMessage] = useState('');
  async function remove() {
    if (!window.confirm(`${label}?`)) return;
    try { await api.delete(path); setMessage('Removed'); }
    catch (err) { setMessage(errorText(err)); }
  }
  return <p><button className="text-red-600" onClick={remove}>{label}</button> <span role="status">{message}</span></p>;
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
    <div className="space-y-5">
      <PageHead title={title}>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Add new</button>
      </PageHead>
      {(error || problem) && <p role="alert" className={errorBox}>{problem || errorText(error)}</p>}
      {editing && (
        <>
          <Editor key={editing.id ?? 'new'} fields={fields} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
          {name === 'projects' && editing.id && <FileInput label="Thumbnail" accept="image/*" path={`/uploads/project-thumbnail/${editing.id}`} />}
        </>
      )}
      {data?.length === 0 && <p className={`${card} text-center text-muted`}>Nothing here yet. Select “Add new” to create the first one.</p>}
      <ul className="space-y-2">
        {data?.map((item) => (
          <li key={item.id} className={`flex items-center justify-between gap-3 rounded-xl border bg-surface py-3 pl-4 pr-2 ${editing?.id === item.id ? 'border-[#5b4bff]' : 'border-line'}`}>
            <span className="min-w-0 break-words font-medium">{item[label]}</span>
            <span className="flex shrink-0 gap-1">
              <button className={smallBtn} onClick={() => setEditing(item)}>Edit</button>
              <button className={dangerBtn} onClick={() => remove(item)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Profile() {
  const { data } = useApi('/profile');
  if (!data) return <p role="status" className="animate-pulse text-muted">Loading…</p>;
  return (
    <div className="space-y-5">
      <PageHead title="Profile" />
      <Editor fields={profileFields} initial={data} onSave={(body) => api.put('/profile', body)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FileInput label="Profile picture (max 2 MB)" accept="image/*" path="/uploads/avatar" />
        <FileInput label="Banner image (wide, max 2 MB)" accept="image/jpeg,image/png,image/webp" path="/uploads/banner" />
        <RemoveButton label="Remove banner" path="/uploads/banner" />
        <FileInput label="Introduction video (MP4, max 20 MB)" accept="video/mp4" path="/uploads/video" />
        <RemoveButton label="Remove video" path="/uploads/video" />
        <FileInput label="Resume PDF (max 5 MB)" accept="application/pdf" path="/uploads/resume" />
      </div>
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
      <PageHead title="Messages" />
      {error && <p role="alert" className={errorBox}>{errorText(error)}</p>}
      {data?.length === 0 && <p className={`${card} text-center text-muted`}>No messages on this page.</p>}
      {data?.map((m) => (
        <article key={m.id} className={`rounded-2xl border bg-surface p-5 ${m.isRead ? 'border-line' : 'border-[#5b4bff] border-l-4'}`}>
          <div className="flex items-start justify-between gap-3">
            <h3 className={`min-w-0 break-words text-lg ${m.isRead ? 'font-medium' : 'font-bold'}`}>{m.subject}</h3>
            {!m.isRead && <span className="shrink-0 rounded-full bg-[#5b4bff] px-2.5 py-0.5 text-xs font-semibold text-white">Unread</span>}
          </div>
          <p className="break-words text-sm text-muted">{m.name}, {m.email}, {new Date(m.createdAt).toLocaleString()}</p>
          <p className="my-4 whitespace-pre-line break-words leading-relaxed">{m.message}</p>
          <div className="flex flex-wrap gap-2">
            <button className={smallBtn} onClick={() => act(() => api.patch(`/contact/${m.id}/read`, { isRead: !m.isRead }))}>Mark as {m.isRead ? 'unread' : 'read'}</button>
            <button className={dangerBtn} onClick={() => window.confirm('Delete this message?') && act(() => api.delete(`/contact/${m.id}`))}>Delete</button>
          </div>
        </article>
      ))}
      <div className="flex justify-between">
        <button className={smallBtn} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button className={smallBtn} disabled={(data?.length ?? 0) < 20} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const check = () => api.get('/auth/me').then((r) => setUser(r.data.data)).catch(() => setUser(null));
  useEffect(() => { check(); }, []);

  if (user === undefined) return <p role="status" className="wrap animate-pulse py-20 text-muted">Checking your session…</p>;
  if (!user) return <Login onDone={check} />;

  const logout = async () => { await api.post('/auth/logout').catch(() => {}); setUser(null); };
  const tabs = [['', 'Profile'], ['messages', 'Messages'], ...Object.entries(resources).map(([k, v]) => [k, v.title])];
  const tab = 'whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors';
  return (
    <div className="wrap grid gap-6 py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
      <aside className="min-w-0 md:sticky md:top-24 md:self-start">
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-2 md:flex-col">
          {tabs.map(([path, text]) => (
            <NavLink key={text} end to={`/admin/${path}`}
              className={({ isActive }) => `${tab} ${isActive ? 'bg-[#5b4bff] text-white' : 'hover:bg-[#5b4bff]/10'}`}>{text}</NavLink>
          ))}
          <button className={`${tab} text-left text-red-600 hover:bg-red-600/10 md:mt-3`} onClick={logout}>Log out</button>
        </nav>
      </aside>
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