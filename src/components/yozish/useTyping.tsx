"use client";

import { useEffect, useRef } from "react";
import { normalize } from "@/lib/yozish/keyboard";

/**
 * Klaviaturadan belgilarni ushlaydi (sahifa bo'ylab).
 * Probel, ' va / kabi tugmalar brauzerning o'z ishini qilmasin (sahifa
 * siljishi, tezkor qidiruv) — shuning uchun to'xtatiladi.
 */
export function useTyping(onChar: (ch: string) => void, enabled: boolean) {
  const cb = useRef(onChar);
  cb.current = onChar;

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const t = e.target as HTMLElement | null;
      if (t && ((t.tagName === "INPUT" && !t.dataset.typing) || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key.length !== 1) return;
      e.preventDefault();
      cb.current(normalize(e.key));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enabled]);
}

/**
 * Planshet va telefon uchun: ekran klaviaturasini ochadigan yashirin maydon.
 * Kompyuterda kerak emas (keydown yetarli), lekin zarar ham qilmaydi.
 */
export function TouchInput({ onChar, enabled }: { onChar: (ch: string) => void; enabled: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  if (!enabled) return null;
  return (
    <div className="mt-3 text-center sm:hidden">
      <input
        ref={ref}
        data-typing="1"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label="Yozish maydoni"
        className="absolute h-px w-px opacity-0"
        onInput={(e) => {
          const v = e.currentTarget.value;
          e.currentTarget.value = "";
          for (const ch of normalize(v)) onChar(ch);
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.focus()}
        className="rounded-xl border-2 border-paper-line bg-white px-4 py-2 text-sm font-extrabold text-ink"
      >
        ⌨️ Ekran klaviaturasini ochish
      </button>
    </div>
  );
}
