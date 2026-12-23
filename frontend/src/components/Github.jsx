import { ArrowUpRight } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { activities } from '../data/activities.js';

// Start the graph at the newest weeks when it is wider than the screen
const showLatest = (el) => {
  if (el) el.scrollLeft = el.scrollWidth;
};

const shade = (count) => (count ? Math.min(1, 0.35 + count / 8) : 0.12);

export default function Github() {
  const { data, error } = useApi('/github');
  if (error) return <p className="wrap py-8 text-muted">GitHub activity is unavailable right now.</p>;
  if (!data) return null;

  const { profileUrl, publicRepos, stars, followers, contributions, repositories = [] } = data;
  const stats = [
    ['Contributions in the last year', contributions?.totalContributions],
    ['Public repositories', publicRepos],
    ['Stars', stars],
    ['Followers', followers],
  ].filter(([, value]) => value > 0);

  return (
    <section id="github" className="wrap scroll-mt-16 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="heading">GitHub activity</h2>
        <a className="btn btn-ghost" href={profileUrl} target="_blank" rel="noreferrer">
          View GitHub profile <ArrowUpRight size={18} />
        </a>
      </div>

      {stats.length > 0 && (
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-display text-3xl font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {contributions && (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <div ref={showLatest} className="overflow-x-auto pb-2">
            <div role="img" aria-label={`${contributions.totalContributions} contributions in the last year`} className="mx-auto flex w-max gap-[3px]">
              {contributions.weeks.map((week, i) => (
                <div key={i} className="flex flex-col gap-[3px]">
                  {week.contributionDays.map((day) => (
                    <span key={day.date} title={`${day.date}: ${day.contributionCount}`}
                      className="size-2.5 rounded-sm bg-[#5b4bff]" style={{ opacity: shade(day.contributionCount) }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {activities.length > 0 && (
        <div className="mt-10">
          <h3 className="font-display text-xl font-bold">My recent work</h3>
          <ul className="mt-5 space-y-6 border-l-2 border-[#5b4bff] pl-6">
            {activities.map((item) => (
              <li key={item.title}>
                {item.date && <p className="text-sm text-muted">{item.date}</p>}
                <p className="font-semibold break-words">
                  {item.url ? (
                    <a className="underline decoration-[#5b4bff] underline-offset-4 hover:text-accent" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                  ) : item.title}
                </p>
                <p className="mt-1 text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      
    </section>
  );
}