import { useEffect } from 'react';
import Projects from '../components/Projects.jsx';
import { Education, Experience } from '../components/Timeline.jsx';
import Github from '../components/Github.jsx';
import Contact from '../components/Contact.jsx';
import Intro from '../components/Intro.jsx';
import Hero from '../components/Hero.jsx';
import SkillIcon from '../components/SkillIcon.jsx';
import { useApi } from '../hooks/useApi.js';

// Also styles the .heading inside Projects, Experience, Contact etc.
const headings = '[&_.heading]:text-3xl md:[&_.heading]:text-4xl [&_.heading]:font-extrabold [&_.heading]:tracking-tight';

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

  const { about, summary, careerJourney, achievements = [], githubUsername, videoUrl } = profile.data;

  // Only show categories that actually have skills.
  const groups = categories.data
    .map((c) => ({ ...c, items: skills.data.filter((s) => s.categoryId === c.id) }))
    .filter((c) => c.items.length > 0);

  return (
    <div className={`overflow-x-clip ${headings}`}>
      <Hero profile={profile.data} />

      <section id="about" className="scroll-mt-16 border-t border-line">
        <div className="wrap grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <h2 className="heading">About me</h2>
                        <p className="whitespace-pre-line text-lg leading-relaxed font-medium md:text-2xl">{about || summary}</p>
            {careerJourney && (
              <p className="mt-5 whitespace-pre-line leading-loose text-muted">{careerJourney}</p>
            )}
            {achievements.length > 0 && (
              <ul className="mt-6 list-disc space-y-2 pl-5 marker:text-[#5b4bff]">
                {achievements.map((a) => <li key={a}>{a}</li>)}
              </ul>
            )}
          </div>
          <div className="min-w-0">
            <Intro src={videoUrl || undefined} />
          </div>
        </div>
      </section>

      <Projects />
      <Experience />

      <section id="skills" className="scroll-mt-16 border-y border-line bg-surface">
        <div className="wrap py-16">
          <h2 className="heading">Skills</h2>
          <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => (
              <div key={group.id} className="border-t-2 border-[#5b4bff] pt-4">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <SkillIcon name={group.name} className="size-5 text-accent" />
                  {group.name}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 rounded-md bg-[#5b4bff]/10 px-3 py-1.5 text-sm font-medium">
                      <SkillIcon name={s.name} className="size-4" />
                      {s.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Education />
      {githubUsername && <Github />}
      <Contact />
    </div>
  );
}