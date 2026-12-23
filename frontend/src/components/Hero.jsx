import { ArrowDown, Download, Mail } from 'lucide-react';
import Typing from './Typing.jsx';
import VideoButton from './VideoButton.jsx';
import { SiLeetcode } from 'react-icons/si';

// Ask Cloudinary for a smaller, face-centred copy. Other URLs stay unchanged.
const portrait = (url) => url.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_fill,g_face,w_640,h_800/');

export default function Hero({ profile }) {
  const { name, title, summary, interests = [], socialLinks = [], githubUsername, resumeUrl, publicEmail, avatarUrl, videoUrl } = profile;
  const leetcode = socialLinks.find((l) => l.platform.toLowerCase() === 'leetcode');
  const links = [
    ...(githubUsername ? [{ platform: 'GitHub', url: `https://github.com/${githubUsername}` }] : []),
    ...(leetcode ? [leetcode] : []),
    ...socialLinks.filter((l) => l !== leetcode && !(githubUsername && l.platform.toLowerCase() === 'github')),
  ];

  return (
    <section className={`wrap grid items-center gap-10 py-12 sm:py-20 ${avatarUrl ? 'md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16' : ''}`}>
      <div className="min-w-0">
        <h1 className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight break-words sm:text-6xl lg:text-7xl">
          {name}
        </h1>
        <p className="mt-4 min-h-16 font-display text-2xl font-semibold text-accent sm:min-h-10 sm:text-3xl">
          <Typing phrases={[title, ...interests].filter(Boolean)} />
        </p>
        <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-muted">{summary}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a className="btn btn-primary justify-center" href="/#projects"><ArrowDown size={18} />View projects</a>
          {videoUrl && <VideoButton src={videoUrl} />}
          {resumeUrl && (
            <a className="btn btn-ghost justify-center" href={resumeUrl} target="_blank" rel="noreferrer"><Download size={18} />Download resume</a>
          )}
          {publicEmail && (
            <a className="btn btn-ghost justify-center" href={`mailto:${publicEmail}`}><Mail size={18} />Contact me</a>
          )}
        </div>

        {links.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5">
            {links.map((l) => (
              <li key={l.platform}>
                <a className="inline-block py-2 font-semibold underline decoration-[#5b4bff] decoration-2 underline-offset-8 hover:text-accent"
                  href={l.url} target="_blank" rel="noreferrer">{l.platform}</a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {avatarUrl && (
        <div className="relative order-first w-40 justify-self-start md:order-none md:w-full">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-[#5b4bff] md:translate-x-5 md:translate-y-5" />
          <img src={portrait(avatarUrl)} alt={name} width="640" height="800"
            className="relative aspect-[4/5] w-full rounded-3xl border border-line object-cover" />
        </div>
      )}
    </section>
  );
}