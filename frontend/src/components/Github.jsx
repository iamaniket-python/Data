import { useApi } from '../hooks/useApi.js';

export default function Github() {
  const { data, error } = useApi('/github');
  if (error) return <p className="wrap py-8 text-muted">GitHub activity is unavailable right now.</p>;
  if (!data) return null;
  return (
    <section id="github" className="wrap py-16">
      <h2 className="heading">GitHub activity</h2>
      <p className="mt-4"><a className="text-accent" href={data.profileUrl} target="_blank" rel="noreferrer">View profile</a>. {data.publicRepos} public repositories, {data.stars} stars, {data.followers} followers.</p>
      {data.contributions && (
        <div className="mt-6 overflow-x-auto">
          <p className="mb-2 text-sm text-muted">{data.contributions.totalContributions} contributions in the last year</p>
          <div className="flex gap-0.5">
            {data.contributions.weeks.map((w, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                {w.contributionDays.map((d) => (
                  <span key={d.date} title={`${d.date}: ${d.contributionCount}`} className="size-2.5 rounded-sm bg-glow"
                    style={{ opacity: d.contributionCount ? Math.min(1, 0.35 + d.contributionCount / 8) : 0.12 }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {data.repositories.map((r) => (
          <li key={r.url}><a className="font-semibold" href={r.url} target="_blank" rel="noreferrer">{r.name}</a><p className="text-sm text-muted">{r.description}</p></li>
        ))}
      </ul>
    </section>
  );
}
