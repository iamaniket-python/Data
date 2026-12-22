import { useEffect, useState } from 'react';

export default function Typing({ phrases }) {
  const [step, setStep] = useState({ index: 0, length: 0, deleting: false });
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phrase = phrases[step.index % phrases.length];

  useEffect(() => {
    if (still) return;
    const full = !step.deleting && step.length === phrase.length;
    const timer = setTimeout(() => {
      setStep(({ index, length, deleting }) => {
        if (full) return { index, length, deleting: true };
        if (deleting && length === 0) return { index: index + 1, length: 0, deleting: false };
        return { index, length: length + (deleting ? -1 : 1), deleting };
      });
    }, full ? 1800 : step.deleting ? 40 : 80);
    return () => clearTimeout(timer);
  }, [step, phrase, still]);

  return (
    <>
      <span className="sr-only">{phrases.join(', ')}</span>
      <span aria-hidden="true">
        {still ? phrase : phrase.slice(0, step.length)}
        <span className="ml-1 border-r-4 border-glow" />
      </span>
    </>
  );
}
