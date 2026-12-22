import { useState } from 'react';

// Put your video at frontend/public/intro.mp4. The section hides if it is missing.
export default function Intro({ src = '/intro.mp4' }) {
  const [missing, setMissing] = useState(false);
  if (missing) return null;

  return (
    <section id="intro" className="wrap py-10">
      <h2 className="heading">A quick introduction</h2>
      <video src={src} controls playsInline preload="metadata" onError={() => setMissing(true)}
        className="mt-6 aspect-video w-full max-w-3xl rounded-2xl border border-line bg-black">
        Your browser cannot play this video.
      </video>
    </section>
  );
}