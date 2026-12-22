import { Download, Mail } from 'lucide-react';
import Typing from './Typing.jsx';

export default function Hero({ profile }) {
  const links = [
    ...(profile.githubUsername ? [{ platform: 'GitHub', url: `https://github.com/${profile.githubUsername}` }] : []),
    ...profile.socialLinks.filter((l) => !(profile.githubUsername && l.platform.toLowerCase() === 'github')),
  ];

  return (
    <section className="wrap grid items-center gap-10 py-20 sm:py-28 md:grid-cols-[1fr_auto]">
      <div>
        <h1 className="font-display text-5xl leading-none font-extrabold break-words sm:text-7xl">{profile.name}</h1>
        <p className="mt-4 min-h-16 font-display text-2xl text-accent sm:min-h-10 sm:text-3xl">
          <Typing phrases={[profile.title, ...profile.interests]} />
        </p>
        <p className="mt-4 max-w-xl text-lg text-muted">{profile.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {profile.resumeUrl && (
            <a className="btn btn-primary" href={profile.resumeUrl} target="_blank" rel="noreferrer"><Download size={18} />Download resume</a>
          )}
          {profile.publicEmail && (
            <a className="btn btn-ghost" href={`mailto:${profile.publicEmail}`}><Mail size={18} />Contact me</a>
          )}
          {links.map((l) => (
            <a key={l.platform} className="btn btn-ghost" href={l.url} target="_blank" rel="noreferrer">{l.platform}</a>
          ))}
        </div>
      </div>
      {profile.avatarUrl && (
        <img src={profile.avatarUrl} alt={profile.name} width="288" height="288"
          className="size-56 rounded-full border-4 border-glow object-cover md:size-72" />
      )}
    </section>
  );
}
