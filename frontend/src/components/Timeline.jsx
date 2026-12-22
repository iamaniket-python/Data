import { useApi } from '../hooks/useApi.js';

const month = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Present');

function Section({ id, title, path, render }) {
  const { data } = useApi(path);
  if (!data?.length) return null;
  return (
    <section id={id} className="wrap py-16">
      <h2 className="heading">{title}</h2>
      <ol className="mt-8 space-y-10 border-l-2 border-line pl-6">
        {data.map((item) => <li key={item.id} className="space-y-2">{render(item)}</li>)}
      </ol>
    </section>
  );
}

export const Experience = () => (
  <Section id="experience" title="Experience" path="/experience" render={(x) => (
    <>
      <h3 className="font-display text-xl font-semibold">{x.role}, {x.company}</h3>
      <p className="text-sm text-muted">{month(x.startDate)} to {month(x.endDate)}</p>
      <ul className="list-disc pl-5 text-muted">{[...x.responsibilities, ...x.achievements].map((t, i) => <li key={i}>{t}</li>)}</ul>
      <p className="text-sm">{x.technologies.join(', ')}</p>
    </>
  )} />
);

export const Education = () => (
  <Section id="education" title="Education" path="/education" render={(x) => (
    <>
      <h3 className="font-display text-xl font-semibold">{x.degree}</h3>
      <p>{x.institution}{x.endYear && `, ${x.endYear}`}</p>
      {x.details && <p className="text-muted">{x.details}</p>}
    </>
  )} />
);
