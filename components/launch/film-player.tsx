"use client";

import { Play, X } from "lucide-react";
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
        <Play size={12} aria-hidden="true" />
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
          <X size={16} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
