import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Menu, Moon, Sun, X } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { useTheme } from '../context/useTheme.js';

const NAME = 'Aniket Shrivastava';
const links = ['About', 'Skills', 'Projects', 'Experience', 'Education', 'Contact'].map((l) => [l, l.toLowerCase()]);
const iconBtn = 'grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/10';
const pill = 'rounded-full border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/10';
const cta = 'rounded-full bg-[#5b4bff] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3f2fd6]';

// Returns the id of the section currently under the header
function useActiveSection() {
  const { pathname } = useLocation();
  const [active, setActive] = useState('');

  useEffect(() => {
    const update = () => {
      let current = '';
      let closest = -Infinity;
      for (const [, id] of links) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= 120 && top > closest) {
          current = id;
          closest = top;
        }
      }
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);

  return active;
}

export default function Layout() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const { data: profile } = useApi('/profile');
  const social = [
    ...(profile?.githubUsername ? [['GitHub', `https://github.com/${profile.githubUsername}`]] : []),
    ...(profile?.socialLinks ?? []).filter((l) => l.platform.toLowerCase() !== 'github').map((l) => [l.platform, l.url]),
    ...(profile?.publicEmail ? [['Email', `mailto:${profile.publicEmail}`]] : []),
  ];

  const items = links.map(([label, id]) => {
    const style = id === 'contact'
      ? `${cta} text-center lg:ml-2`
      : `rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:bg-[#5b4bff]/10 hover:text-ink ${
          active === id ? 'bg-[#5b4bff]/10 text-ink' : 'text-muted'
        }`;
    return (
      <a key={id} href={`/#${id}`} onClick={() => setOpen(false)}
        aria-current={active === id ? 'location' : undefined} className={style}>
        {label}
      </a>
    );
  });

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur-lg">
        <nav className="wrap flex h-16 items-center justify-between gap-3">
          <Link to="/" onClick={() => setOpen(false)} className="min-w-0 truncate font-display text-lg font-extrabold tracking-tight">
            {NAME}
          </Link>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-0.5 lg:flex">{items}</div>
            <button onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'} className={iconBtn}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className={`${iconBtn} lg:hidden`}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden lg:hidden">
              <div className="wrap flex flex-col gap-1 pb-4">{items}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main><Outlet /></main>

      <footer className="mt-20 border-t border-line">
        <div className="wrap py-14">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Hiring a developer?</h2>
              <p className="mt-2 text-muted">Send me a message about the role.</p>
            </div>
            <a href="/#contact" className={`${cta} self-start px-7 py-3 md:self-auto`}>Contact me</a>
          </div>
          {social.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {social.map(([label, url]) => (
                <li key={label}><a href={url} target="_blank" rel="noreferrer" className={`${pill} inline-block`}>{label}</a></li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted">
            <span>© {new Date().getFullYear()} {NAME}</span>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className={`${pill} flex items-center gap-2`}>
              <ArrowUp size={16} /> Back to top
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}