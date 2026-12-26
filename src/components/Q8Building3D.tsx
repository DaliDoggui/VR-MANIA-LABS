"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ThemeMode } from "@/types/platform";

interface Q8Building3DProps {
  theme: ThemeMode;
  /** Scroll reveal progress 0 (full hero 3D centered) -> 1 (docked right beside WE MAKE DIGITAL WORK) */
  progress: number;
}

function createMonolithSignTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = isDark ? "#151E30" : "#1B273F";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle concrete vertical texture lines
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let x = 0; x < 512; x += 16) {
      ctx.fillRect(x, 0, 2, 512);
    }

    // Crisp Swiss architectural typography: Q8 / Tech / Labs
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 104px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("Q8", 68, 175);

    ctx.font = "700 84px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillStyle = "#E2E8F0";
    ctx.fillText("Tech", 68, 275);

    ctx.font = "600 80px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillStyle = "#CBD5E1";
    ctx.fillText("Labs", 68, 368);

    // Signature coral architectural bar underneath
    ctx.fillStyle = "#F46B84";
    ctx.fillRect(68, 405, 136, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createConcreteTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = isDark ? "#232D3F" : "#37445C";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const v = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.055)";
      ctx.fillStyle = v;
      ctx.fillRect(x, y, 4, 3);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 255, 255);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Q8Building3D({ theme, progress }: Q8Building3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);
  const themeRef = useRef(theme);
  progressRef.current = progress;
  themeRef.current = theme;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isDark = theme === "dark";

    const scene = new THREE.Scene();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(320, container.clientHeight);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.2, 2.25, 11.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.15 : 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Studio Architectural Lighting
    const ambient = new THREE.AmbientLight(isDark ? 0x8ea4cc : 0xfff7e6, isDark ? 0.85 : 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(isDark ? 0xdbeafe : 0xfffaf0, isDark ? 1.9 : 2.3);
    keyLight.position.set(-7, 11, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5db4f5, isDark ? 1.5 : 1.1);
    rimLight.position.set(9, 6, -5);
    scene.add(rimLight);

    // Warm Coral Architectural Accent Lights
    const coralLightLeft = new THREE.PointLight(0xff4d6d, isDark ? 5.2 : 3.2, 8.5);
    coralLightLeft.position.set(-1.9, -0.5, 1.4);
    scene.add(coralLightLeft);

    const coralLightRight = new THREE.PointLight(0xff4d6d, isDark ? 4.8 : 2.8, 8.5);
    coralLightRight.position.set(2.1, 0.2, 1.2);
    scene.add(coralLightRight);

    const cyanCubeLight = new THREE.PointLight(0x5db4f5, isDark ? 4.5 : 2.6, 8);
    cyanCubeLight.position.set(0.6, 1.1, 2.2);
    scene.add(cyanCubeLight);

    // Master Pavilion Group
    const pavilion = new THREE.Group();
    pavilion.position.set(0, -0.45, 0);
    scene.add(pavilion);

    const concreteTex = createConcreteTexture(isDark);
    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      color: isDark ? 0x2a3548 : 0x3b4860,
      roughness: 0.58,
      metalness: 0.22,
    });
    const darkConcreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      color: isDark ? 0x161f30 : 0x212d44,
      roughness: 0.45,
      metalness: 0.35,
    });
    const coralGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xff4668,
      emissive: 0xd9264e,
      emissiveIntensity: isDark ? 0.55 : 0.32,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: isDark ? 0.68 : 0.72,
    });
    const cyanGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: isDark ? 0.34 : 0.2,
      roughness: 0.1,
      metalness: 0.12,
      transparent: true,
      opacity: isDark ? 0.44 : 0.5,
    });

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      edgeColor?: number
    ) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      pavilion.add(mesh);
      if (edgeColor !== undefined) {
        const edges = new THREE.EdgesGeometry(geo);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.85 })
        );
        line.position.set(x, y, z);
        pavilion.add(line);
      }
      return mesh;
    };

    // 1. Wide Brutalist Cantilever Slab (Centerpiece horizontal deck)
    addBox(5.8, 0.28, 2.35, -0.1, 0.12, 0.25, concreteMat);
    // Subtle dark underside shadow rim
    addBox(5.6, 0.08, 2.15, -0.1, -0.04, 0.25, darkConcreteMat);

    // 2. Ground Support Plinths & Concrete Pillars
    addBox(0.95, 1.45, 1.35, -1.35, -0.75, 0.15, darkConcreteMat);
    addBox(0.9, 0.82, 0.9, -2.95, -1.06, -0.1, concreteMat);
    addBox(1.5, 0.28, 0.7, 0.35, -1.32, 0.45, darkConcreteMat);
    addBox(1.15, 1.35, 1.25, 2.95, -0.8, -0.35, concreteMat);
    // Rear architectural concrete backdrop slab
    addBox(2.2, 3.6, 0.55, 2.65, 0.45, -1.45, concreteMat);

    // 3. Glowing Translucent Coral-Red Architectural Glass Columns (Signature Mockup Accent!)
    addBox(0.86, 1.48, 0.96, -2.18, -0.74, 0.38, coralGlassMat, 0xff8fa3);
    addBox(1.15, 0.62, 0.95, -0.62, 2.15, -0.15, coralGlassMat, 0xff8fa3);
    addBox(0.82, 2.45, 0.88, 2.15, -0.25, 0.05, coralGlassMat, 0xff8fa3);

    // 4. Mid-Level Dark Concrete Cantilever Framing the Center Display
    addBox(2.25, 1.55, 1.65, -0.75, 1.05, -0.1, darkConcreteMat);
    addBox(0.65, 1.15, 1.0, -1.95, 0.85, 0.1, concreteMat);

    // 5. Centerpiece Luminous Cyan Glass Cube + Spinning 3D Wireframe Globe!
    addBox(1.78, 1.32, 1.35, 0.48, 1.05, 0.55, darkConcreteMat, 0x7dd3fc);
    addBox(0.88, 1.32, 1.35, 1.45, 1.05, 0.55, cyanGlassMat, 0xbae6fd);

    // Wireframe Architectural Globe mounted inside the centerpiece screen
    const globeGroup = new THREE.Group();
    globeGroup.position.set(0.45, 1.04, 1.24);
    const globeGeo = new THREE.SphereGeometry(0.42, 14, 10);
    const globeWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(globeGeo),
      new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.9 })
    );
    globeGroup.add(globeWire);
    // Equator accent ring
    const eqGeo = new THREE.RingGeometry(0.44, 0.455, 36);
    const eqMesh = new THREE.Mesh(
      eqGeo,
      new THREE.MeshBasicMaterial({ color: 0x5db4f5, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    eqMesh.rotation.x = Math.PI * 0.36;
    globeGroup.add(eqMesh);
    pavilion.add(globeGroup);

    // 6. Iconic Upper-Right "Q8 Tech Labs" Monolith Tower
    const signTex = createMonolithSignTexture(isDark);
    const monolithMaterials = [
      darkConcreteMat, // +x
      darkConcreteMat, // -x
      darkConcreteMat, // +y
      darkConcreteMat, // -y
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35, metalness: 0.25 }), // +z front face!
      darkConcreteMat, // -z
    ];
    const monolithGeo = new THREE.BoxGeometry(1.52, 1.92, 1.28);
    const monolith = new THREE.Mesh(monolithGeo, monolithMaterials);
    monolith.position.set(2.12, 2.38, 0.12);
    monolith.castShadow = true;
    pavilion.add(monolith);

    // Upper bridge connecting monolith to center volume
    addBox(1.85, 0.42, 1.15, 0.65, 1.92, -0.25, darkConcreteMat);
    addBox(1.2, 0.32, 0.9, 2.95, 1.25, 0.1, concreteMat);

    // 7. Sweeping Luminous Orbiting Energy Ribbon (Around right wing of building)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 0.4, 1.45),
      new THREE.Vector3(1.8, 0.75, 1.65),
      new THREE.Vector3(3.45, 1.45, 0.85),
      new THREE.Vector3(3.7, 2.15, -0.45),
      new THREE.Vector3(2.3, 2.35, -1.2),
      new THREE.Vector3(0.4, 1.5, -1.1),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.032, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.92,
    });
    const ribbon = new THREE.Mesh(tubeGeo, tubeMat);
    pavilion.add(ribbon);

    // Subtle Secondary Floor Reflection Plane
    const floorGeo = new THREE.PlaneGeometry(18, 12);
    const floorMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x0b101b : 0xe9e1ce,
      roughness: 0.22,
      metalness: isDark ? 0.55 : 0.15,
      transparent: true,
      opacity: isDark ? 0.68 : 0.45,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.48;
    floor.receiveShadow = true;
    pavilion.add(floor);

    // Smooth Mouse Parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointer.tx = nx;
      pointer.ty = ny;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Pause render loop cleanly when scrolled out of sight (0 lag!)
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const p = Math.max(0, Math.min(1, progressRef.current));
      const eased = 1 - Math.pow(1 - p, 3);

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      // Scroll-Driven 3D Choreography:
      // p=0: Centered dramatic establishing 3D building view
      // p=1: Glides smoothly to right architectural showcase angle beside "WE MAKE DIGITAL WORK."
      const isDesktop = (container.clientWidth || 1000) >= 820;
      const targetX = isDesktop ? eased * 2.15 : 0;
      const targetScale = isDesktop ? 1.08 - eased * 0.14 : 0.78;
      pavilion.position.x += (targetX - pavilion.position.x) * 0.09;
      pavilion.position.y = -0.42 + Math.sin(t * 0.85) * 0.045;
      pavilion.scale.setScalar(pavilion.scale.x + (targetScale - pavilion.scale.x) * 0.09);

      // Architectural 3/4 orbit rotation blending scroll + subtle mouse parallax
      const baseRotY = -0.22 + (1 - eased) * 0.18 + Math.sin(t * 0.35) * 0.04;
      pavilion.rotation.y = baseRotY + pointer.x * 0.14;
      pavilion.rotation.x = 0.06 + pointer.y * 0.05;

      // Spin wireframe globe inside centerpiece display
      globeGroup.rotation.y = t * 0.45;

      // Subtle living pulse on coral glass & ribbon
      coralLightLeft.intensity = (isDark ? 5.0 : 3.0) + Math.sin(t * 1.8) * 0.6;
      coralLightRight.intensity = (isDark ? 4.6 : 2.6) + Math.cos(t * 1.6) * 0.5;

      camera.lookAt(isDesktop ? eased * 0.45 : 0, 0.35, 0);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      concreteTex.dispose();
      signTex.dispose();
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Q8 Tech Labs Architectural Building"
      className="h-full w-full"
    />
  );
}
