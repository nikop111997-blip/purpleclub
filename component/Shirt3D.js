"use client";

import { useEffect, useRef, useState } from "react";

export default function Shirt3D() {
  const mount = useRef(null);
  const target = useRef(-0.35); // desired angle (radians)
  const drag = useRef(null);
  const [isBack, setIsBack] = useState(false);
  const [status, setStatus] = useState("loading");

  const turnTo = (angle) => {
    target.current = angle;
    setIsBack(Math.cos(angle) < 0);
  };
  const showSide = (back) => {
    const base = back ? Math.PI : 0;
    const turn = Math.PI * 2;
    turnTo(Math.round((target.current - base) / turn) * turn + base);
  };

  useEffect(() => {
    let frame, renderer, observer;
    let dead = false;
    const disposables = [];

    async function init() {
      const THREE = await import("three");
      const loader = new THREE.TextureLoader();
      const [front, back, mask, depth] = await Promise.all(
        ["front-texture.jpg", "back-texture.jpg", "mask.png", "depth.png"].map((f) =>
          loader.loadAsync(`/${f}`)
        )
      );
      if (dead) return;
      disposables.push(front, back, mask, depth);
      front.colorSpace = back.colorSpace = THREE.SRGBColorSpace;
      front.anisotropy = back.anisotropy = 8;

      // Read the height map that gives the shirt its rounded body
      const { width: w, height: h } = depth.image;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(depth.image, 0, 0);
      const pixels = ctx.getImageData(0, 0, w, h).data;

      const geometry = new THREE.PlaneGeometry(8, 9.4, w - 1, h - 1);
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, (pixels[i * 4] / 255) * 0.75);
      geometry.computeVertexNormals();

      const scene = new THREE.Scene();
      const shirt = new THREE.Group();
      [front, back].forEach((map, i) => {
        const material = new THREE.MeshLambertMaterial({
          map,
          alphaMap: mask,
          alphaTest: 0.5,
          // the back half is the same shape turned around, so mirror its outline
          side: THREE.FrontSide,
        });
        let geo = geometry;
        if (i === 1) {
          geo = geometry.clone();
          const p = geo.attributes.position;
          const n = geo.attributes.normal;
          for (let v = 0; v < p.count; v++) {
            p.setZ(v, -p.getZ(v));
            n.setXYZ(v, n.getX(v), n.getY(v), -n.getZ(v));
          }
          // flip triangle winding so the surface faces backwards
          const index = geo.index.array;
          for (let t = 0; t < index.length; t += 3) {
            [index[t + 1], index[t + 2]] = [index[t + 2], index[t + 1]];
          }
          const uv = geo.attributes.uv;
          const maskUv = uv.clone();
          for (let v = 0; v < uv.count; v++) uv.setX(v, 1 - uv.getX(v));
          geo.setAttribute("uv1", maskUv); // outline keeps the unmirrored UVs
          const backMask = mask.clone();
          backMask.channel = 1;
          material.alphaMap = backMask;
          disposables.push(backMask);
        }
        disposables.push(geo, material);
        shirt.add(new THREE.Mesh(geo, material));
      });
      scene.add(shirt);

      scene.add(new THREE.AmbientLight(0xffffff, 2.5));
      const key = new THREE.DirectionalLight(0xffffff, 1.1);
      key.position.set(-3, 4, 8);
      scene.add(key);

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.position.z = 19;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      const el = mount.current;
      el.appendChild(renderer.domElement);

      const resize = () => {
        renderer.setSize(el.clientWidth, el.clientHeight);
        camera.aspect = el.clientWidth / el.clientHeight;
        camera.updateProjectionMatrix();
      };
      observer = new ResizeObserver(resize);
      observer.observe(el);
      resize();

      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let last = performance.now();
      shirt.rotation.y = target.current;
      const tick = (now) => {
        const ease = calm ? 1 : 1 - Math.exp(-(now - last) / 90);
        last = now;
        shirt.rotation.y += (target.current - shirt.rotation.y) * ease;
        renderer.render(scene, camera);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      setStatus("ready");
    }

    init().catch((err) => {
      console.error("3D shirt failed:", err);
      if (!dead) setStatus("failed");
    });

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, []);

  const release = (e) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    // a quick flick carries on a little
    if (e.timeStamp - d.time < 80) turnTo(target.current + d.speed * 12);
  };

  return (
    <div>
      <div
        ref={mount}
        role="img"
        aria-label={`Purple Club T-shirt, ${isBack ? "back" : "front"} view. Use arrow keys to rotate.`}
        tabIndex={0}
        className="relative cursor-grab active:cursor-grabbing select-none"
        style={{ height: "min(320px, 38dvh)", touchAction: "pan-y" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, time: e.timeStamp, speed: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          d.speed = (e.clientX - d.x) * 0.012;
          d.x = e.clientX;
          d.time = e.timeStamp;
          turnTo(target.current + d.speed);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") turnTo(target.current - 0.35);
          if (e.key === "ArrowRight") turnTo(target.current + 0.35);
        }}
      >
        {status !== "ready" && (
          <img src="/tshirt/front.webp" alt="" className="absolute inset-0 w-full h-full object-contain" />
        )}
      </div>

      <div className="flex justify-center gap-2 mt-2">
        {["Front", "Back"].map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => showSide(i === 1)}
            aria-pressed={isBack === (i === 1)}
            className={`px-5 py-1.5 rounded-full text-sm font-semibold ${
              isBack === (i === 1) ? "bg-lime-300 text-[#1d0636]" : "text-white/70"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-white/50 mt-2">Drag the shirt to spin it</p>
    </div>
  );
}