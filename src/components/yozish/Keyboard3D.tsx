"use client";

import { memo, useEffect, useState } from "react";
import { FINGER_COLORS, FINGER_NAMES, ROWS, ROW_OFFSET, keyFor, shiftSide, type Finger } from "@/lib/yozish/keyboard";
import { cn } from "@/lib/utils";

/**
 * 3D klaviatura: tugmalar barmoq rangida, keyingi tugma yonib turadi,
 * bosilgan tugma pastga «botadi». «Tugma ovi» o'yinida esa tugmadan
 * hamster chiqib turadi.
 */

const FINGER_BY_KEY = new Map<string, Finger>();
ROWS.flat().forEach((k) => {
  const f = keyFor(k)?.finger;
  if (f) FINGER_BY_KEY.set(k, f);
});

function useHeldKeys() {
  const [held, setHeld] = useState<Set<string>>(new Set());
  useEffect(() => {
    const norm = (e: KeyboardEvent) => (e.key === "Shift" ? (e.location === 2 ? "shift-r" : "shift-l") : keyFor(e.key)?.key ?? e.key.toLowerCase());
    const down = (e: KeyboardEvent) => {
      const k = norm(e);
      setHeld((s) => (s.has(k) ? s : new Set(s).add(k)));
    };
    const up = (e: KeyboardEvent) => {
      const k = norm(e);
      setHeld((s) => {
        if (!s.has(k)) return s;
        const n = new Set(s);
        n.delete(k);
        return n;
      });
    };
    const clear = () => setHeld(new Set());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return held;
}

function Key({
  label,
  finger,
  width = 1,
  hot,
  held,
  mole,
  learned,
  mark,
}: {
  label: string;
  finger?: Finger;
  width?: number;
  hot?: boolean;
  held?: boolean;
  mole?: boolean;
  learned?: boolean;
  mark?: boolean;
}) {
  const color = finger ? FINGER_COLORS[finger] : "#cbd5e1";
  return (
    <div className="relative" style={{ width: `calc(var(--u) * ${width} - 4px)` }}>
      {mole ? (
        <span className="yz-mole pointer-events-none absolute -top-[95%] left-1/2 z-10 -translate-x-1/2 text-[calc(var(--u)*0.62)] leading-none">
          🐹
        </span>
      ) : null}
      <div
        className={cn(
          "relative grid h-[calc(var(--u)-4px)] select-none place-items-center rounded-lg border font-mono text-[calc(var(--u)*0.34)] font-bold uppercase transition-[transform,box-shadow,background-color] duration-75",
          held ? "translate-y-[4px] shadow-[0_1px_0_rgba(15,23,42,.35)]" : "shadow-[0_5px_0_rgba(15,23,42,.35)]",
          hot ? "yz-hot z-[1] text-white" : "text-ink",
          mole && "yz-mole-key text-white",
          mark && !hot && "-translate-y-1 ring-4 ring-amber-300",
        )}
        style={{
          background: hot || mole ? color : learned === false ? "#f1f5f9" : `color-mix(in srgb, ${color} 26%, white)`,
          borderColor: hot || mole ? "white" : `color-mix(in srgb, ${color} 45%, white)`,
          opacity: learned === false ? 0.55 : 1,
        }}
      >
        {label}
        {label === "f" || label === "j" ? <span className="absolute bottom-[18%] h-[2px] w-[22%] rounded bg-current opacity-60" /> : null}
      </div>
    </div>
  );
}

export const Keyboard3D = memo(function Keyboard3D({
  next,
  mole,
  known,
  marks,
  className,
}: {
  /** Keyingi yoziladigan belgi — tugmasi yonadi. */
  next?: string | null;
  /** «Tugma ovi»: shu tugmadan hamster chiqadi. */
  mole?: string | null;
  /** O'rganilgan tugmalar (qolganlari xira). */
  known?: Set<string>;
  /** Yangi o'rganiladigan tugmalar — sariq hoshiya bilan. */
  marks?: string[];
  className?: string;
}) {
  const held = useHeldKeys();
  const target = next ? keyFor(next) : null;
  const shiftHot = target?.shift ? shiftSide(target.finger) : null;

  return (
    <div className={cn("select-none", className)}>
      <div className="mx-auto w-fit [perspective:1400px]">
        <div
          className="flex flex-col gap-[4px] rounded-2xl bg-gradient-to-b from-slate-700 to-slate-900 p-[calc(var(--u)*0.25)] shadow-[0_18px_40px_-18px_rgba(0,0,0,.7)] [transform:rotateX(22deg)] [--u:min(52px,calc((100vw-48px)/15))]"
        >
          {ROWS.map((row, r) => (
            <div key={r} className="flex gap-[4px]" style={{ paddingLeft: `calc(var(--u) * ${ROW_OFFSET[r]})` }}>
              {r === 3 ? <Key label="shift" width={1.25} held={held.has("shift-l")} hot={shiftHot === "left"} mark={marks?.includes("Shift")} /> : null}
              {row.map((k) => (
                <Key
                  key={k}
                  label={k}
                  finger={FINGER_BY_KEY.get(k)}
                  hot={target?.key === k}
                  mole={mole === k}
                  held={held.has(k)}
                  learned={known ? known.has(k) : undefined}
                  mark={marks?.includes(k)}
                />
              ))}
              {r === 3 ? <Key label="shift" width={1.6} held={held.has("shift-r")} hot={shiftHot === "right"} mark={marks?.includes("Shift")} /> : null}
            </div>
          ))}
          <div className="flex justify-center gap-[4px]">
            <Key label="probel" width={6.5} finger="T" hot={target?.key === " "} held={held.has(" ")} />
          </div>
        </div>
      </div>

      {target ? (
        <p className="mt-3 text-center text-sm font-bold text-ink-soft">
          Keyingi:{" "}
          <span
            className="mx-1 inline-grid min-w-[2rem] place-items-center rounded-md px-1.5 py-0.5 font-mono text-white"
            style={{ background: FINGER_COLORS[target.finger] }}
          >
            {next === " " ? "probel" : next}
          </span>
          — {FINGER_NAMES[target.finger]} barmoq
          {target.shift ? ` + ${shiftHot === "left" ? "chap" : "o'ng"} Shift` : ""}
        </p>
      ) : null}
    </div>
  );
});

/** Barmoq ranglari izohi. */
export function FingerLegend() {
  const items: [Finger, string][] = [
    ["L5", "Jimjiloq"],
    ["L4", "Nomsiz"],
    ["L3", "O'rta"],
    ["L2", "Chap ko'rsatkich"],
    ["R2", "O'ng ko'rsatkich"],
    ["T", "Bosh barmoq"],
  ];
  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs font-bold text-ink-mute">
      {items.map(([f, label]) => (
        <span key={f} className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded" style={{ background: FINGER_COLORS[f] }} />
          {label}
        </span>
      ))}
    </div>
  );
}
