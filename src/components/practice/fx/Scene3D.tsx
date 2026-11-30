"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface OverlayItem {
  key: string;
  /** Tekislikdagi nuqta (px) va balandlik. */
  x: number;
  y: number;
  z?: number;
  node: ReactNode;
  /** Joy o'zgarganda silliq ko'chish davomiyligi (soniya). */
  move?: number;
}

const PERSPECTIVE = 1200;

/**
 * Yengil 3D sahna — faqat CSS transform (videokarta bajaradi, JavaScript
 * kutubxonasi yo'q). Sichqoncha bilan biroz buriladi; telefonda va
 * «harakatni kamaytirish» yoqilgan bo'lsa — qimirlamaydi.
 *
 * Yozuvlar (`overlay`) 3D ichida emas, ustidagi tekis qatlamda chiziladi:
 * 3D nuqtaning ekrandagi joyi hisoblanadi. Shuning uchun ular hech qachon
 * binolar ichiga kirib qolmaydi va doim o'qiladi.
 */
export function Stage3D({
  width,
  height,
  tiltX = 55,
  tiltZ = -28,
  stageHeight,
  lift = 0,
  overlay,
  className,
  children,
}: {
  /** Tekislik o'lchami (px). Kichik ekranda avtomatik kichrayadi. */
  width: number;
  height: number;
  tiltX?: number;
  tiltZ?: number;
  /** Sahna balandligi (px). Standart — tekislik balandligidan biroz katta. */
  stageHeight?: number;
  /** Tekislikni pastga surish (px) — baland binolar tepada kesilmasin. */
  lift?: number;
  overlay?: OverlayItem[];
  className?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(width);
  const [tilt, setTilt] = useState({ x: tiltX, z: tiltZ });
  const H = stageHeight ?? Math.round(height * 1.05);
  const scale = Math.min(1, boxW / (width * 1.08));

  // Konteyner kengligiga moslash
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setBoxW(el.clientWidth || width);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  // Sichqoncha bilan yengil burilish (rAF bilan — kadrda bir marta)
  useEffect(() => {
    setTilt({ x: tiltX, z: tiltZ });
    const el = box.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;

    let frame = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setTilt({ x: tiltX - dy * 8, z: tiltZ + dx * 12 }));
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      setTilt({ x: tiltX, z: tiltZ });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [tiltX, tiltZ]);

  /** Tekislikdagi (x, y, z) nuqtaning konteynerdagi joyi. */
  const project = (px: number, py: number, pz = 0) => {
    const a = (tilt.z * Math.PI) / 180;
    const b = (tilt.x * Math.PI) / 180;
    const lx = px - width / 2;
    const ly = py - height / 2;
    const x1 = lx * Math.cos(a) - ly * Math.sin(a);
    const y1 = lx * Math.sin(a) + ly * Math.cos(a);
    const y2 = (y1 * Math.cos(b) - pz * Math.sin(b)) * scale + lift * scale;
    const z2 = (y1 * Math.sin(b) + pz * Math.cos(b)) * scale;
    const f = PERSPECTIVE / (PERSPECTIVE - z2);
    return { left: boxW / 2 + x1 * scale * f, top: (H * scale) / 2 + y2 * f };
  };

  return (
    <div
      ref={box}
      className={cn("relative select-none overflow-hidden", className)}
      style={{ height: H * scale, perspective: PERSPECTIVE }}
    >
      <div
        className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]"
        style={{ transform: `translate(-50%, calc(-50% + ${lift * scale}px)) scale(${scale})`, width, height }}
      >
        <div
          ref={plane}
          className="fx-plane absolute inset-0 [transform-style:preserve-3d]"
          style={{ "--tx": `${tilt.x}deg`, "--tz": `${tilt.z}deg` } as CSSProperties}
        >
          {children}
        </div>
      </div>

      {overlay?.map((o) => {
        const pos = project(o.x, o.y, o.z ?? 0);
        return (
          <div
            key={o.key}
            className="pointer-events-none absolute left-0 top-0"
            style={{
              transform: `translate3d(${pos.left}px, ${pos.top}px, 0)`,
              transition: `transform ${o.move ?? 0.35}s ${o.move ? "cubic-bezier(.45,.05,.25,1)" : "ease-out"}`,
            }}
          >
            <div className="pointer-events-auto absolute bottom-0 left-0 -translate-x-1/2">{o.node}</div>
          </div>
        );
      })}
    </div>
  );
}

/** Rangni qoraytirish/oqartirish (soya uchun). `amt` −1…1. */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.round(Math.min(255, Math.max(0, amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${g},${b})`;
}

/**
 * 3D quti (kub, minora, bino). Tekislikda (x, y) nuqtada, balandligi `h`.
 * `top` — ustki yuzadagi tarkib (emoji, yozuv).
 */
export function Box3D({
  x = 0,
  y = 0,
  w,
  d,
  h,
  color,
  top,
  front,
  className,
  style,
  glow,
}: {
  x?: number;
  y?: number;
  w: number;
  d: number;
  h: number;
  color: string;
  top?: ReactNode;
  front?: ReactNode;
  className?: string;
  style?: CSSProperties;
  glow?: boolean;
}) {
  const face = "absolute [backface-visibility:visible]";
  return (
    <div
      className={cn("absolute [transform-style:preserve-3d]", className)}
      style={{ left: x - w / 2, top: y - d / 2, width: w, height: d, ...style }}
    >
      {/* yerdagi soya */}
      <div className="absolute -inset-1.5 rounded-md bg-ink/15" />
      <div
        className={cn(face, "fx-box-face left-0 top-0 grid place-items-center")}
        style={{
          width: w,
          height: d,
          transform: `translateZ(${h}px)`,
          background: shade(color, 0.12),
          boxShadow: glow ? `0 0 26px 6px ${color}` : undefined,
        }}
      >
        {top}
      </div>
      <div
        className={cn(face, "fx-box-face left-0 grid place-items-center overflow-hidden")}
        style={{ top: d - h, width: w, height: h, transformOrigin: "bottom", transform: "rotateX(-90deg)", background: shade(color, -0.12) }}
      >
        {front}
      </div>
      <div
        className={cn(face, "fx-box-face left-0")}
        style={{ top: -h, width: w, height: h, transformOrigin: "bottom", transform: "rotateX(-90deg)", background: shade(color, -0.3) }}
      />
      <div
        className={cn(face, "fx-box-face top-0")}
        style={{ left: w - h, width: h, height: d, transformOrigin: "right", transform: "rotateY(90deg)", background: shade(color, -0.25) }}
      />
      <div
        className={cn(face, "fx-box-face top-0")}
        style={{ left: -h, width: h, height: d, transformOrigin: "right", transform: "rotateY(90deg)", background: shade(color, -0.05) }}
      />
    </div>
  );
}
