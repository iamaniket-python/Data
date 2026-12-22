import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { ProjectLinks } from '../components/Projects.jsx';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: p, error } = useApi(`/projects/${encodeURIComponent(slug)}`);
  useEffect(() => {
    if (!p) return;
    const before = document.title;
    document.title = p.title;
    return () => { document.title = before; };
  }, [p]);

  if (error) return <div className="wrap py-32"><p>This project could not be loaded.</p><Link to="/" className="btn btn-primary mt-4">Go to home page</Link></div>;
  if (!p) return <p className="wrap py-32 text-muted">Loading project…</p>;
  return (
    <article className="wrap max-w-3xl space-y-6 py-16">
      <h1 className="heading">{p.title}</h1>
      {p.thumbnailUrl && <img src={p.thumbnailUrl} alt="" className="w-full rounded-xl" />}
      <p className="whitespace-pre-line text-muted">{p.description}</p>
      {p.features.length > 0 && <><h2 className="font-display text-2xl font-semibold">Key features</h2>
        <ul className="list-disc pl-5">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></>}
      <p>{p.technologies.join(', ')}</p>
      <ProjectLinks project={p} />
    </article>
  );
}
