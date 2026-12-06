"use client";

import { useRef } from "react";

// "Watch the film": the captioned launch film in a full-screen native dialog.
// The hero behind it is the same footage without captions.
export default function FilmPlayer({ src, poster }: { src: string; poster: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const open = () => {
    dialog.current?.showModal();
    video.current?.play().catch(() => {});
  };
  const close = () => {
    video.current?.pause();
    dialog.current?.close();
  };

  return (
    <>
      <button type="button" className="lp-button lp-button--film" onClick={open}>
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
        </svg>
        Watch the film
      </button>
      <dialog
        ref={dialog}
        className="lp-film"
        aria-label="Arqus launch film"
        onClose={() => video.current?.pause()}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <video ref={video} src={src} poster={poster} controls playsInline preload="none" />
        <button type="button" className="lp-film__close" onClick={close} aria-label="Close the film">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </dialog>
    </>
  );
}
