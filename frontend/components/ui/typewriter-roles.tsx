'use client';

import { useState, useEffect } from 'react';

export function TypewriterRoles({ roles }: { roles: string[] }) {
  const [text, setText] = useState(roles[0] ?? '');

  useEffect(() => {
    if (!roles || roles.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(roles[0]);
      return;
    }

    let ri = 0;
    let ci = roles[0].length;
    let deleting = true;
    let timerId: ReturnType<typeof setTimeout>;

    function tick() {
      const word = roles[ri];
      if (deleting) {
        ci -= 1;
        setText(word.slice(0, Math.max(0, ci)));
      } else {
        ci += 1;
        setText(word.slice(0, ci));
      }

      let delay = deleting ? 40 : 80;

      if (!deleting && ci >= word.length) {
        delay = 1800;
        deleting = true;
      } else if (deleting && ci <= 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        ci = 0;
        delay = 260;
      }

      timerId = setTimeout(tick, delay);
    }

    timerId = setTimeout(tick, 1800);

    return () => clearTimeout(timerId);
  }, [roles]);

  return (
    <div
      className="text-sm sm:text-xl text-[#35E4FF] min-h-[1.6em] mb-5 flex items-center justify-center tracking-normal font-normal select-none px-2 text-center font-mono"
      aria-live="off"
    >
      <span>{text}</span>
      <span
        className="inline-block w-[8px] h-[1.05em] bg-[#35E4FF] ml-[4px] align-[-2px] animate-pulse motion-reduce:hidden"
        aria-hidden="true"
      />
    </div>
  );
}
