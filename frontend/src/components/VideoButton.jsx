import { useRef } from 'react';
import { Play, X } from 'lucide-react';

export default function VideoButton({ src }) {
  const dialog = useRef(null);
  const video = useRef(null);

  const open = () => {
    dialog.current.showModal();
    video.current.play()?.catch(() => {}); // the play control still works if this is blocked
  };

  return (
    <>
      <button type="button" className="btn btn-ghost justify-center" onClick={open}>
        <Play size={18} />Watch my introduction
      </button>
      <dialog ref={dialog} aria-label="My introduction video" onClose={() => video.current.pause()}
        className="m-auto w-[min(92vw,56rem)] rounded-2xl bg-black p-3 text-white backdrop:bg-black/80">
        <div className="mb-2 flex justify-end">
          <button type="button" aria-label="Close video" onClick={() => dialog.current.close()}
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/15">
            <X size={20} />
          </button>
        </div>
        <video ref={video} src={src} controls playsInline preload="none" className="max-h-[75vh] w-full rounded-lg" />
      </dialog>
    </>
  );
}