import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';

const filters = [['', 'All'], ['FULL_STACK', 'Full stack'], ['BACKEND', 'Backend'], ['FRONTEND', 'Frontend'], ['AI', 'AI projects']];

export function ProjectLinks({ project }) {
  return (
    <div className="flex gap-4 font-semibold text-accent">
      {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">GitHub</a>}
      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo</a>}
    </div>
  );
}

export default function Projects() {
  const { data, loading, error, retry } = useApi('/projects?limit=100');
  const [filter, setFilter] = useState('');
  const shown = (data ?? []).filter((p) => p.published && (!filter || p.categories.includes(filter)));

  return (
    <section id="projects" className="wrap py-16">
      <h2 className="heading">Projects</h2>
      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map(([value, label]) => (
          <button key={label} onClick={() => setFilter(value)} aria-pressed={filter === value}
            className={`rounded-md border border-line px-3 py-1.5 ${filter === value ? 'bg-accent text-on-accent' : 'bg-surface'}`}>{label}</button>
        ))}
      </div>
      {loading && <p className="mt-6 text-muted">Loading projects…</p>}
      {error && <button className="btn btn-ghost mt-6" onClick={retry}>Projects did not load. Try again</button>}
      {data && !shown.length && <p className="mt-6 text-muted">No projects in this category yet.</p>}
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {shown.map((p) => (
          <article key={p.id} className="overflow-hidden rounded-xl border border-line bg-surface">
            {p.thumbnailUrl && <img src={p.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
            <div className="space-y-3 p-5">
              <h3 className="font-display text-xl font-semibold"><Link to={`/projects/${p.slug}`}>{p.title}</Link></h3>
              <p className="line-clamp-3 text-muted">{p.description}</p>
              <p className="text-sm">{p.technologies.join(', ')}</p>
              <ProjectLinks project={p} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
