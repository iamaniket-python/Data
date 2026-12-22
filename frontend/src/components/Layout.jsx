import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { useTheme } from '../context/useTheme.js';

const links = ['About', 'Skills', 'Projects', 'Experience', 'Contact'].map((l) => [l, `/#${l.toLowerCase()}`]);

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
    <a key={href} href={href} onClick={() => setOpen(false)} className="py-2 font-medium text-muted hover:text-ink">{label}</a>
  ));

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur">
        <nav className="wrap flex h-16 items-center justify-between">
          <Link to="/" className="font-display text-xl font-extrabold">Portfolio</Link>
          <div className="flex items-center gap-6">
            <div className="hidden gap-6 md:flex">{items}</div>
            <button onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'} className="p-2">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="p-2 md:hidden">
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden md:hidden">
              <div className="wrap flex flex-col pb-3">{items}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main><Outlet /></main>
      <footer className="border-t border-line py-8">
        <div className="wrap flex flex-wrap justify-between gap-4 text-sm text-muted">
          <span>© {new Date().getFullYear()} {profile?.name}</span>
          {social.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}
          <button onClick={() => window.scrollTo({ top: 0 })}>Back to top</button>
        </div>
      </footer>
    </>
  );
}
