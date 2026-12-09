"use client";

// A code screen in front of the preview. The site is static, so this keeps
// casual visitors out; it is not access control: the pages and assets are
// still public files for anyone who goes looking. Unlocked once per browser.

import { useEffect, useRef, useState } from "react";

const KEY = "arqus-preview";
// sha-256 of "arqus:" + the code, so the code itself is not in the bundle
const HASH = "6beff89d39b529b1f69313faba30932d2f1157396fd233897e17c49d58b1b51f";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function Gate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"checking" | "locked" | "open">("checking");
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let ok = false;
    try {
      ok = localStorage.getItem(KEY) === HASH;
    } catch {}
    setState(ok ? "open" : "locked");
  }, []);
  useEffect(() => {
    if (state === "locked") input.current?.focus();
  }, [state]);

  const submit = async (value: string) => {
    if ((await sha256(`arqus:${value}`)) === HASH) {
      try {
        localStorage.setItem(KEY, HASH);
      } catch {}
      setState("open");
    } else {
      setWrong(true);
      setCode("");
      setTimeout(() => setWrong(false), 600);
    }
  };

  if (state === "open") return <>{children}</>;
  return (
    <div className="mr-gate">
      {state === "locked" && (
        <form
          className="mr-gate__box"
          data-wrong={wrong || undefined}
          onSubmit={(e) => {
            e.preventDefault();
            submit(code);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/assets/arqus-wordmark-white-cropped.png`} alt="Arqus" className="mr-gate__mark" />
          <label htmlFor="mr-gate-code" className="mr-gate__label">
            Preview · enter code
          </label>
          <input
            id="mr-gate-code"
            ref={input}
            className="mr-gate__input"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={code}
            aria-invalid={wrong || undefined}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 4);
              setCode(v);
              if (v.length === 4) submit(v);
            }}
          />
          <span className="mr-gate__hint" role="status">
            {wrong ? "Wrong code" : " "}
          </span>
        </form>
      )}
    </div>
  );
}
