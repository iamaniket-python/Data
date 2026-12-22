import { useEffect } from 'react';
import Projects from '../components/Projects.jsx';
import { Education, Experience } from '../components/Timeline.jsx';
import Github from '../components/Github.jsx';
import Contact from '../components/Contact.jsx';
import Intro from '../components/Intro.jsx';
import Hero from '../components/Hero.jsx';
import { useApi } from '../hooks/useApi.js';

// Section layout: one column on mobile, sticky heading on the left on desktop.
const split = 'wrap grid scroll-mt-16 gap-8 pt-20 pb-12 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16';
const title = 'heading lg:sticky lg:top-24 lg:self-start';

// Also styles the .heading inside Projects, Experience, Contact etc.
const headings = [
  '[&_.heading]:text-4xl md:[&_.heading]:text-5xl',
  '[&_.heading]:font-extrabold [&_.heading]:tracking-tight',
  "[&_.heading]:after:mt-3 [&_.heading]:after:block [&_.heading]:after:h-1.5 [&_.heading]:after:w-14 [&_.heading]:after:rounded-full [&_.heading]:after:bg-[#5b4bff] [&_.heading]:after:content-['']",
].join(' ');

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

  if (all.some((r) => r.loading)) {
    return (
      <div className="wrap animate-pulse space-y-4 py-32" role="status" aria-label="Loading portfolio">
        <div className="h-12 w-3/5 rounded-lg bg-line" />
        <div className="h-5 w-4/5 rounded-lg bg-line" />
        <div className="h-5 w-2/3 rounded-lg bg-line" />
      </div>
    );
  }

  const { about, summary, careerJourney, achievements = [], githubUsername } = profile.data;

  // Only show categories that actually have skills.
  const groups = categories.data
    .map((c) => ({ ...c, items: skills.data.filter((s) => s.categoryId === c.id) }))
    .filter((c) => c.items.length > 0);

  return (
    <div className={`overflow-x-clip ${headings}`}>
      <style>{'@keyframes ticker { to { transform: translateX(-50%); } }'}</style>

      <div className="wrap pt-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#3f2fd6] via-[#5b4bff] to-[#007f6d] p-1 shadow-xl shadow-[#5b4bff]/20">
         <Intro src={profile.data.videoUrl || undefined} />
        </div>
      </div>
      <Hero profile={profile.data} />
      <Intro />

      {skills.data.length > 0 && (
        <div
          aria-hidden="true"
          className="group my-6 -rotate-[1.5deg] scale-[1.02] overflow-hidden bg-gradient-to-r from-[#3f2fd6] via-[#5b4bff] to-[#007f6d] py-4 text-white"
        >
          <div className="flex w-max animate-[ticker_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex gap-12 whitespace-nowrap px-6 text-xl font-bold">
                {skills.data.map((s) => <li key={s.id}>{s.name}</li>)}
              </ul>
            ))}
          </div>
        </div>
      )}

      <section id="about" className={split}>
        <h2 className={title}>About me</h2>
        <div>
          <p className="max-w-[38ch] whitespace-pre-line text-xl leading-relaxed md:text-2xl">{about || summary}</p>
          {careerJourney && (
            <p className="mt-6 max-w-[65ch] whitespace-pre-line leading-loose text-muted">{careerJourney}</p>
          )}
          {achievements.length > 0 && (
            <ul className="mt-8 grid gap-3">
              {achievements.map((a) => (
                <li key={a} className="rounded-r-xl border-l-4 border-[#5b4bff] bg-[#5b4bff]/10 px-5 py-4">{a}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="skills" className={split}>
        <h2 className={title}>Skills</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => (
            <article
              key={group.id}
              className="rounded-2xl border border-line p-6 transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/5"
            >
              <h3 className="font-display text-lg font-semibold">{group.name}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((s) => (
                  <li key={s.id} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">{s.name}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <Projects />
      <Experience />
      <Education />
      {githubUsername && <Github />}
      <Contact />
    </div>
  );
}