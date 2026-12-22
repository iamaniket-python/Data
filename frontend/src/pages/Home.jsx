import { useEffect } from 'react';
import Projects from '../components/Projects.jsx';
import { Education, Experience } from '../components/Timeline.jsx';
import Github from '../components/Github.jsx';
import Contact from '../components/Contact.jsx';
import Hero from '../components/Hero.jsx';
import { useApi } from '../hooks/useApi.js';

export default function Home() {
  const profile = useApi('/profile');
  const categories = useApi('/skill-categories');
  const skills = useApi('/skills?limit=100');
  const all = [profile, categories, skills];
  const ready = all.every((r) => r.data);

  // Scroll to "/#section" once the content exists.
  useEffect(() => {
    if (ready && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [ready]);

  if (all.some((r) => r.error)) {
    return (
      <div className="wrap py-32" role="alert">
        <p>The portfolio could not load. Check your connection, then try again.</p>
        <button className="btn btn-primary mt-4" onClick={() => all.forEach((r) => r.retry())}>Try again</button>
      </div>
    );
  }
  if (all.some((r) => r.loading)) return <p className="wrap py-32 text-muted" role="status">Loading portfolio…</p>;

  const { about, careerJourney, achievements } = profile.data;
  return (
    <>
      <Hero profile={profile.data} />
      <section id="about" className="wrap py-16">
        <h2 className="heading">About me</h2>
        <div className="mt-6 max-w-2xl space-y-4 whitespace-pre-line text-muted">
          <p>{about || profile.data.summary}</p>
          {careerJourney && <p>{careerJourney}</p>}
          {achievements.length > 0 && <ul className="list-disc pl-5">{achievements.map((a) => <li key={a}>{a}</li>)}</ul>}
        </div>
      </section>
      <section id="skills" className="wrap py-16">
        <h2 className="heading">Skills</h2>
        <dl className="mt-8 divide-y divide-line border-y border-line">
          {categories.data.map((category) => (
            <div key={category.id} className="grid gap-3 py-5 sm:grid-cols-[14rem_1fr]">
              <dt className="font-display text-lg font-semibold">{category.name}</dt>
              <dd className="flex flex-wrap gap-2">
                {skills.data.filter((s) => s.categoryId === category.id).map((s) => (
                  <span key={s.id} className="rounded-md border border-line bg-surface px-3 py-1">{s.name}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <Projects />
      <Experience />
      <Education />
      {profile.data.githubUsername && <Github />}
      <Contact />
    </>
  );
}
