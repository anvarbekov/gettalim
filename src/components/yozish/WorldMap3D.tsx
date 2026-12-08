"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";

/**
 * Yozish akademiyasi xaritasi — 15 ta uchib yuruvchi orol (Three.js).
 *
 * Tezlik uchun:
 *  - bu fayl faqat /yozish sahifasida, alohida bo'lak bo'lib yuklanadi;
 *  - geometriya va materiallar umumiy, yo'l toshlari — bitta InstancedMesh;
 *  - piksel zichligi 1.75 dan oshmaydi;
 *  - xarita ko'rinmasa yoki tab yashirin bo'lsa, chizish to'xtaydi;
 *  - chiqishda hamma narsa tozalanadi (xotira oqmaydi).
 */

export interface IslandInfo {
  n: number;
  color: string;
  emoji: string;
  stars: number;
  unlocked: boolean;
}

interface Api {
  focus: (n: number, instant?: boolean) => void;
  update: (islands: IslandInfo[], current: number) => void;
}

const SPACING = 3.3;
const posOf = (i: number) => new THREE.Vector3(Math.sin(i * 0.9) * 4.2, 0, -i * SPACING);

function labelTexture(info: IslandInfo): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";
  // doira
  g.beginPath();
  g.arc(128, 62, 52, 0, Math.PI * 2);
  g.fillStyle = info.unlocked ? "#ffffff" : "#e2e8f0";
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = info.unlocked ? info.color : "#94a3b8";
  g.stroke();
  g.fillStyle = info.unlocked ? "#0f172a" : "#64748b";
  g.font = "bold 52px system-ui, sans-serif";
  g.fillText(info.unlocked ? String(info.n) : "🔒", 128, 66);
  // yulduzlar
  g.font = "34px system-ui, sans-serif";
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = i < info.stars ? 1 : 0.22;
    g.fillText("⭐", 78 + i * 50, 140);
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function WorldMap3D({
  islands,
  current,
  selected,
  onSelect,
  onFail,
}: {
  islands: IslandInfo[];
  current: number;
  selected: number;
  onSelect: (n: number) => void;
  onFail: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api | null>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const first = useRef({ islands, current, selected });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const dpr = window.devicePixelRatio || 1;
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: dpr < 2, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(dpr, 1.75));
    } catch {
      onFail();
      return;
    }

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xdbeafe, 16, 46);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x7aa2ff, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.7);
    sun.position.set(6, 12, 8);
    scene.add(sun);

    // Suv
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(70, 48),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.85 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -2.2, -22);
    scene.add(water);

    // Umumiy geometriyalar
    const topGeo = new THREE.CylinderGeometry(1.25, 1.1, 0.45, 6);
    const rockGeo = new THREE.ConeGeometry(1.1, 1.7, 6);
    const treeGeo = new THREE.ConeGeometry(0.22, 0.6, 6);
    const poleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6);
    const flagGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.5, -0.15, 0),
      new THREE.Vector3(0, -0.3, 0),
    ]);
    flagGeo.setIndex([0, 1, 2]);
    flagGeo.computeVertexNormals();
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8b6b4a, flatShading: true, roughness: 0.95 });
    const rockLocked = new THREE.MeshStandardMaterial({ color: 0x64748b, flatShading: true, roughness: 0.95 });
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, flatShading: true });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
    const flagMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, emissive: 0x7c4a03 });
    const lockedTop = new THREE.MeshStandardMaterial({ color: 0xa8b3c4, flatShading: true });

    interface IslandObj {
      group: THREE.Group;
      top: THREE.Mesh;
      rock: THREE.Mesh;
      sprite: THREE.Sprite;
      flag: THREE.Group;
      trees: THREE.Mesh[];
      topMat: THREE.MeshStandardMaterial;
      base: THREE.Vector3;
      n: number;
    }

    const objs: IslandObj[] = first.current.islands.map((info, i) => {
      const group = new THREE.Group();
      const base = posOf(i);
      group.position.copy(base);
      const topMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(info.color), flatShading: true, roughness: 0.7 });
      const top = new THREE.Mesh(topGeo, topMat);
      top.userData.n = info.n;
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.rotation.x = Math.PI;
      rock.position.y = -1.05;
      rock.userData.n = info.n;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(info), depthWrite: false }));
      sprite.scale.set(1.7, 1.06, 1);
      sprite.position.y = 1.55;
      const flag = new THREE.Group();
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 0.55;
      const cloth = new THREE.Mesh(flagGeo, flagMat);
      cloth.position.y = 1.1;
      flag.add(pole, cloth);
      flag.position.set(0.7, 0.2, 0.2);
      const trees = [0, 1].map((k) => {
        const t = new THREE.Mesh(treeGeo, treeMat);
        t.position.set(k ? -0.6 : -0.15, 0.5, k ? -0.35 : -0.75);
        return t;
      });
      group.add(top, rock, sprite, flag, ...trees);
      scene.add(group);
      return { group, top, rock, sprite, flag, trees, topMat, base, n: info.n };
    });

    // Yo'l toshlari — bitta InstancedMesh
    const stones = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.11, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
      (objs.length - 1) * 5,
    );
    const m = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < objs.length - 1; i++) {
      const a = objs[i].base;
      const b = objs[i + 1].base;
      for (let s = 1; s <= 5; s++) {
        const t = s / 6;
        m.makeTranslation(a.x + (b.x - a.x) * t, -0.2 + Math.sin(t * Math.PI) * 0.35, a.z + (b.z - a.z) * t);
        stones.setMatrixAt(k++, m);
      }
    }
    stones.instanceMatrix.needsUpdate = true;
    scene.add(stones);

    // «Siz shu yerdasiz» — aylanuvchi kristall
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0x9d174d, emissiveIntensity: 0.6, flatShading: true }),
    );
    scene.add(gem);

    // Havodagi zarrachalar
    const pts = new Float32Array(160 * 3);
    for (let i = 0; i < 160; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 24;
      pts[i * 3 + 1] = Math.random() * 6 - 1;
      pts[i * 3 + 2] = -Math.random() * 52 + 4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.8 }));
    scene.add(particles);

    // Holatni yangilash
    let currentN = first.current.current;
    const applyStatus = (list: IslandInfo[], cur: number) => {
      currentN = cur;
      list.forEach((info, i) => {
        const o = objs[i];
        if (!o) return;
        o.top.material = info.unlocked ? o.topMat : lockedTop;
        o.topMat.color.set(info.color);
        o.rock.material = info.unlocked ? rockMat : rockLocked;
        o.flag.visible = info.stars > 0;
        o.trees.forEach((t) => (t.visible = info.unlocked));
        const mat = o.sprite.material as THREE.SpriteMaterial;
        mat.map?.dispose();
        mat.map = labelTexture(info);
        mat.needsUpdate = true;
      });
    };
    applyStatus(first.current.islands, first.current.current);

    // Kamera
    const cam = { x: 0, y: 0, z: 0, lx: 0, ly: 0, lz: 0 };
    const focus = (n: number, instant = false) => {
      const p = objs[n - 1]?.base;
      if (!p) return;
      const to = { x: p.x * 0.6, y: p.y + 5.2, z: p.z + 7.8, lx: p.x * 0.85, ly: p.y + 0.2, lz: p.z - 1.2 };
      gsap.killTweensOf(cam);
      if (instant || calm) Object.assign(cam, to);
      else gsap.to(cam, { ...to, duration: 1.1, ease: "power2.inOut" });
    };
    focus(first.current.selected, true);

    // O'lcham
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Sichqoncha / barmoq
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const pickables = objs.flatMap((o) => [o.top, o.rock]);
    let hovered: IslandObj | null = null;
    const hit = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const n = ray.intersectObjects(pickables, false)[0]?.object.userData.n as number | undefined;
      return n ? objs[n - 1] : null;
    };
    let moveFrame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(moveFrame);
      moveFrame = requestAnimationFrame(() => {
        const o = hit(e);
        if (o === hovered) return;
        if (hovered) gsap.to(hovered.group.scale, { x: 1, y: 1, z: 1, duration: 0.25 });
        hovered = o;
        if (o) gsap.to(o.group.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.25 });
        cv.style.cursor = o ? "pointer" : "grab";
      });
    };
    const onClick = (e: PointerEvent) => {
      const o = hit(e);
      if (o) select.current(o.n);
    };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onClick);

    // Chizish sikli — faqat ko'rinib turganda
    const clock = new THREE.Clock();
    const loop = () => {
      const t = clock.getElapsedTime();
      if (!calm) {
        objs.forEach((o, i) => {
          o.group.position.y = o.base.y + Math.sin(t * 1.1 + i * 0.7) * 0.09;
          o.group.rotation.y = Math.sin(t * 0.4 + i) * 0.06;
        });
        particles.rotation.y = t * 0.02;
        water.position.y = -2.2 + Math.sin(t * 0.6) * 0.05;
      }
      const g = objs[currentN - 1];
      if (g) {
        gem.position.set(g.group.position.x, g.group.position.y + 2.55 + Math.sin(t * 2.2) * 0.12, g.group.position.z);
        gem.rotation.y = t * 1.6;
      }
      camera.position.set(cam.x, cam.y, cam.z);
      camera.lookAt(cam.lx, cam.ly, cam.lz);
      renderer.render(scene, camera);
    };
    let visible = true;
    let running = false;
    const sync = () => {
      const should = visible && document.visibilityState === "visible";
      if (should && !running) {
        renderer.setAnimationLoop(loop);
        running = true;
      } else if (!should && running) {
        renderer.setAnimationLoop(null);
        running = false;
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    const lost = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    cv.addEventListener("webglcontextlost", lost);
    sync();

    api.current = { focus, update: applyStatus };
    setReady(true);

    return () => {
      api.current = null;
      renderer.setAnimationLoop(null);
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(moveFrame);
      document.removeEventListener("visibilitychange", sync);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onClick);
      cv.removeEventListener("webglcontextlost", lost);
      gsap.killTweensOf(cam);
      objs.forEach((o) => gsap.killTweensOf(o.group.scale));
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((mm) => {
          (mm as THREE.SpriteMaterial).map?.dispose();
          mm.dispose();
        });
      });
      [rockMat, rockLocked, treeMat, poleMat, flagMat, lockedTop].forEach((mm) => mm.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    };
    // Sahna bir marta quriladi; keyingi o'zgarishlar api orqali
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api.current?.update(islands, current);
  }, [islands, current]);

  useEffect(() => {
    api.current?.focus(selected);
  }, [selected]);

  return (
    <div ref={wrap} className="absolute inset-0">
      <canvas
        ref={canvas}
        className={`block h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        aria-label="Bosqichlar xaritasi"
      />
    </div>
  );
}
