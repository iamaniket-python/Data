import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Menu, Moon, Sun, X } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { useTheme } from '../context/useTheme.js';

const NAME = 'Aniket Shrivastava';
const links = ['About', 'Skills', 'Projects', 'Experience', 'Contact'].map((l) => [l, `/#${l.toLowerCase()}`]);
const iconBtn = 'grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/10';
const pill = 'rounded-full border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-[#5b4bff] hover:bg-[#5b4bff]/10';

export default function Layout() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { data: profile } = useApi('/profile');
  const social = [
    ...(profile?.githubUsername ? [['GitHub', `https://github.com/${profile.githubUsername}`]] : []),
    ...(profile?.socialLinks ?? []).filter((l) => l.platform.toLowerCase() !== 'github').map((l) => [l.platform, l.url]),
    ...(profile?.publicEmail ? [['Email', `mailto:${profile.publicEmail}`]] : []),
  ];
  const items = links.map(([label, href]) => (
    <a key={href} href={href} onClick={() => setOpen(false)}
      className="rounded-full px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-[#5b4bff]/10 hover:text-ink">
      {label}
    </a>
  ));

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur-lg">
        <nav className="wrap flex h-16 items-center justify-between gap-3">
          <Link to="/" onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-2.5">
            {/* <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#5b4bff] to-[#007f6d] text-sm font-extrabold text-white">AS</span> */}
            <span className="truncate font-display text-lg font-extrabold tracking-tight">{NAME}</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="hidden items-center md:flex">{items}</div>
            <button onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'} className={iconBtn}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className={`${iconBtn} md:hidden`}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden md:hidden">
              <div className="wrap flex flex-col gap-1 pb-4">{items}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main><Outlet /></main>

      <footer className="mt-16">
        <div aria-hidden="true" className="h-1 bg-gradient-to-r from-[#3f2fd6] via-[#5b4bff] to-[#007f6d]" />
        <div className="wrap py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            {/* <p className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{NAME}</p> */}
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {social.map(([label, url]) => (
                  <li key={label}><a href={url} target="_blank" rel="noreferrer" className={`${pill} inline-block`}>{label}</a></li>
                ))}
              </ul>
            )}
          </div>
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