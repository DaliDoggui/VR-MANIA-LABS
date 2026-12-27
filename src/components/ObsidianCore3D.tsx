"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  Line,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";

// 14 deterministic 3D constellation node coordinates around the central core
const NODE_COORDS: [number, number, number][] = [
  [1.52, 0.92, 0.35],
  [-1.48, 0.88, 0.42],
  [1.36, -0.96, 0.54],
  [-1.42, -0.84, 0.48],
  [0.12, 1.66, 0.32],
  [-0.18, -1.62, 0.28],
  [1.76, -0.05, -0.35],
  [-1.72, 0.12, -0.32],
  [0.88, 1.24, -0.95],
  [-0.92, 1.18, -0.88],
  [0.94, -1.16, -0.86],
  [-0.86, -1.24, -0.92],
  [0.04, 0.38, 1.62],
  [-0.08, -0.44, -1.58],
];

// 31 deterministic fiber-optic links connecting the 14 nodes & core neighborhood
const FIBER_LINKS: [number, number][] = [
  [0, 4], [0, 6], [0, 8], [0, 12],
  [1, 4], [1, 7], [1, 9], [1, 12],
  [2, 5], [2, 6], [2, 10], [2, 12],
  [3, 5], [3, 7], [3, 11], [3, 12],
  [4, 8], [4, 9], [5, 10], [5, 11],
  [6, 8], [6, 10], [7, 9], [7, 11],
  [8, 9], [10, 11], [8, 13], [9, 13],
  [10, 13], [11, 13], [0, 2],
];

function NetworkCoreSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const outerIcoRef = useRef<THREE.Mesh>(null);
  const innerBoxRef = useRef<THREE.Mesh>(null);
  const bladesRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { camera } = useThree();

  const nodeVectors = useMemo(
    () => NODE_COORDS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    []
  );

  // 14 live streaming data packets assigned to distinct fiber links
  const packets = useMemo(
    () =>
      Array.from({ length: 14 }, (_, idx) => {
        const [fromIdx, toIdx] = FIBER_LINKS[(idx * 2) % FIBER_LINKS.length];
        return {
          from: nodeVectors[fromIdx],
          to: nodeVectors[toIdx],
          speed: 0.28 + (idx % 5) * 0.09,
          offset: (idx * 0.19) % 1,
        };
      }),
    [nodeVectors]
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const px = state.pointer.x;
    const py = state.pointer.y;

    // Smooth pointer-driven rotation & subtle camera parallax
    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        px * 0.42 + t * 0.12,
        0.05
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -py * 0.26 + Math.sin(t * 0.35) * 0.08,
        0.05
      );
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px * 0.38, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py * 0.28, 0.04);
    camera.lookAt(0, 0, 0);

    // Central core counter-rotation
    if (outerIcoRef.current) {
      outerIcoRef.current.rotation.y += delta * 0.35;
      outerIcoRef.current.rotation.x += delta * 0.2;
    }
    if (innerBoxRef.current) {
      innerBoxRef.current.rotation.y -= delta * 0.55;
      innerBoxRef.current.rotation.z += delta * 0.32;
    }

    // 4 Orbiting Blades slow orbit
    if (bladesRef.current) {
      bladesRef.current.rotation.y += delta * 0.42;
      bladesRef.current.rotation.z = Math.sin(t * 0.5) * 0.14;
    }

    // Dual Gyroscopic Orbital Rings counter-rotation
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.24;
      outerRingRef.current.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.4) * 0.08;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.36;
      innerRingRef.current.rotation.y += delta * 0.28;
    }

    // 14 Live Streaming Data Packets interpolating along fiber links via Vector3.lerpVectors
    for (let i = 0; i < packets.length; i++) {
      const mesh = packetRefs.current[i];
      if (!mesh) continue;
      const p = packets[i];
      const progress = (t * p.speed + p.offset) % 1;
      tmpPos.lerpVectors(p.from, p.to, progress);
      mesh.position.copy(tmpPos);
    }
  });

  return (
    <>
      {/* Studio Procedural Lighting — Obsidian + Electric Blue + Violet */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e8f4ff"
          scale={[6, 3, 1]}
          position={[0, 5, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={3.0}
          color="#2563eb"
          scale={5}
          position={[-5, 1, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#751fff"
          scale={[4, 6, 1]}
          position={[5, -1, 2]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.38} color="#dbeafe" />
      <directionalLight position={[4, 6, 5]} intensity={1.9} color="#e0f2fe" />
      <pointLight position={[-4, 2, -2]} intensity={3.2} color="#2563eb" distance={12} />
      <pointLight position={[3, -2, 3]} intensity={2.6} color="#751fff" distance={10} />

      <Float speed={1.6} rotationIntensity={0.22} floatIntensity={0.38}>
        <group ref={rootRef}>
          {/* 1. Central Core: Wireframe Icosahedron (radius 0.62) + Inner Glowing RoundedBox (0.52^3) */}
          <mesh ref={outerIcoRef}>
            <icosahedronGeometry args={[0.62, 1]} />
            <meshPhysicalMaterial
              color="#0a1026"
              emissive="#00e5ff"
              emissiveIntensity={0.65}
              metalness={0.85}
              roughness={0.18}
              clearcoat={1}
              wireframe
            />
          </mesh>

          <RoundedBox
            ref={innerBoxRef}
            args={[0.52, 0.52, 0.52]}
            radius={0.08}
            smoothness={4}
          >
            <meshStandardMaterial
              color="#2563eb"
              emissive="#751fff"
              emissiveIntensity={1.2}
              metalness={0.5}
              roughness={0.2}
            />
          </RoundedBox>

          {/* 2. Orbiting Blades: 4 slim metallic RoundedBox panels at radius 1.08 + glowing #00E5FF LED bar */}
          <group ref={bladesRef}>
            {[0, 1, 2, 3].map((i) => {
              const angle = (i * Math.PI) / 2;
              return (
                <group
                  key={i}
                  position={[Math.cos(angle) * 1.08, 0, Math.sin(angle) * 1.08]}
                  rotation={[0, -angle + Math.PI / 2, 0]}
                >
                  <RoundedBox args={[0.46, 0.26, 0.06]} radius={0.015} smoothness={3}>
                    <meshPhysicalMaterial
                      color="#0d1326"
                      metalness={0.92}
                      roughness={0.2}
                      clearcoat={0.9}
                    />
                  </RoundedBox>
                  {/* Top Glowing #00E5FF LED Accent Bar */}
                  <mesh position={[0, 0.145, 0]}>
                    <boxGeometry args={[0.38, 0.022, 0.04]} />
                    <meshStandardMaterial
                      color="#00e5ff"
                      emissive="#00e5ff"
                      emissiveIntensity={2.4}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              );
            })}
          </group>

          {/* 3. 14 3D Constellation Nodes (Alternating #00E5FF Octahedron Hubs & #751FFF Spheres) */}
          {NODE_COORDS.map((pos, idx) =>
            idx % 2 === 0 ? (
              <mesh key={`node-${idx}`} position={pos}>
                <octahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial
                  color="#00e5ff"
                  emissive="#00e5ff"
                  emissiveIntensity={1.5}
                  metalness={0.6}
                  roughness={0.2}
                />
              </mesh>
            ) : (
              <mesh key={`node-${idx}`} position={pos}>
                <sphereGeometry args={[0.056, 16, 16]} />
                <meshStandardMaterial
                  color="#751fff"
                  emissive="#8b5cf6"
                  emissiveIntensity={1.4}
                  metalness={0.5}
                  roughness={0.25}
                />
              </mesh>
            )
          )}

          {/* 4. 31 Translucent Glowing Fiber-Optic Links */}
          {FIBER_LINKS.map(([a, b], idx) => (
            <Line
              key={`link-${idx}`}
              points={[NODE_COORDS[a], NODE_COORDS[b]]}
              color={idx % 2 === 0 ? "#38bdf8" : "#8b5cf6"}
              lineWidth={1}
              transparent
              opacity={0.34}
            />
          ))}

          {/* 5. 14 Live Streaming Luminous Data Packets */}
          {packets.map((_, idx) => (
            <mesh
              key={`pkt-${idx}`}
              ref={(el) => {
                packetRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive="#00e5ff"
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          ))}

          {/* 6. Dual Gyroscopic Orbital Rings */}
          <mesh ref={outerRingRef} rotation={[Math.PI * 0.38, 0.2, 0]}>
            <torusGeometry args={[1.92, 0.014, 16, 120]} />
            <meshStandardMaterial
              color="#2563eb"
              emissive="#38bdf8"
              emissiveIntensity={1.4}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>

          <mesh ref={innerRingRef} rotation={[-Math.PI * 0.28, 0.5, 0.4]}>
            <torusGeometry args={[1.48, 0.012, 16, 100]} />
            <meshStandardMaterial
              color="#a78bfa"
              emissive="#751fff"
              emissiveIntensity={1.3}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
        </group>
      </Float>

      <ContactShadows
        position={[0, -2.18, 0]}
        opacity={0.45}
        scale={7}
        blur={2.5}
        far={4}
        color="#2563eb"
      />
    </>
  );
}

function StaticSculptureFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <svg
        viewBox="0 0 360 360"
        className="h-full w-full max-w-[360px]"
        aria-label="Q8 Tech Labs 3D Core Emblem"
      >
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#751FFF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="148" fill="url(#coreGlow)" opacity="0.4" />
        <ellipse
          cx="180"
          cy="180"
          rx="145"
          ry="58"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.5"
          transform="rotate(-24 180 180)"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="116"
          ry="44"
          fill="none"
          stroke="#8B5CF6"
          strokeWidth="1.2"
          transform="rotate(32 180 180)"
        />
        <polygon
          points="180,108 242,144 242,216 180,252 118,216 118,144"
          fill="#0B1124"
          stroke="#00E5FF"
          strokeWidth="2"
        />
        <rect
          x="152"
          y="152"
          width="56"
          height="56"
          rx="10"
          fill="#2563EB"
          stroke="#93C5FD"
          strokeWidth="1.5"
        />
        {[
          [92, 118],
          [268, 122],
          [256, 246],
          [104, 242],
          [180, 56],
          [180, 304],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="5" fill={i % 2 === 0 ? "#00E5FF" : "#751FFF"} />
        ))}
      </svg>
    </div>
  );
}

export function ObsidianCore3D() {
  const [canRenderWebGL, setCanRenderWebGL] = useState(true);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setCanRenderWebGL(false);
        return;
      }
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setCanRenderWebGL(false);
    } catch {
      setCanRenderWebGL(false);
    }
  }, []);

  if (!canRenderWebGL) {
    return <StaticSculptureFallback />;
  }

  return (
    <div className="relative h-full w-full" aria-label="Interactive 3D Geometric Network Core">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <NetworkCoreSculpture />
        </Suspense>
      </Canvas>
    </div>
  );
}
