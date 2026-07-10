"use client";
// Three.js powered 3D animated background — floating glass spheres,
// wireframe geometry, holographic rings, particle field, dynamic lights.

import { useRef, useMemo, Suspense, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Float,
  MeshDistortMaterial,
  Icosahedron,
  Torus,
  Octahedron,
  Points,
  PointMaterial,
  Sparkles,
  Stars,
} from "@react-three/drei";
import * as THREE from "three";
import { useEffect } from "react";

// ============================================================
// SUBSCRIBE HELPERS (module-scope, hoisted)
// ============================================================
const noopSubscribe = () => () => {};
const getTrue = () => true;
const getFalse = () => false;
const getTabVisible = () => !document.hidden;
function subscribeTabVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
function getLowPower() {
  const isMobile = window.innerWidth < 768;
  const isLowPower = (navigator.hardwareConcurrency || 4) < 4;
  return isMobile && isLowPower;
}

// ============================================================
// FLOATING GLASS SPHERE
// ============================================================
function GlassSphere({
  position,
  scale = 1,
  color = "#00d4ff",
  speed = 1,
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime() * speed;
    meshRef.current.rotation.y = t * 0.2;
    meshRef.current.rotation.x = Math.sin(t * 0.3) * 0.2;
  });

  return (
    <Float speed={1.5 * speed} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial
          color={color}
          distort={0.35}
          speed={1.5}
          roughness={0.05}
          metalness={0.9}
          transparent
          opacity={0.35}
          transmission={0.9}
          thickness={1.2}
          ior={1.4}
          envMapIntensity={1.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </Float>
  );
}

// ============================================================
// WIREFRAME GEOMETRIC OBJECTS
// ============================================================
function WireframeObject({
  position,
  type = "ico",
  scale = 1,
  color = "#00d4ff",
  speed = 1,
}: {
  position: [number, number, number];
  type?: "ico" | "octa" | "torus";
  scale?: number;
  color?: string;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime() * speed;
    meshRef.current.rotation.x = t * 0.3;
    meshRef.current.rotation.y = t * 0.4;
  });

  return (
    <Float speed={2} rotationIntensity={0.6} floatIntensity={1.2}>
      {type === "ico" && (
        <Icosahedron ref={meshRef as any} args={[1, 1]} position={position} scale={scale}>
          <meshBasicMaterial color={color} wireframe transparent opacity={0.4} />
        </Icosahedron>
      )}
      {type === "octa" && (
        <Octahedron ref={meshRef as any} args={[1, 0]} position={position} scale={scale}>
          <meshBasicMaterial color={color} wireframe transparent opacity={0.35} />
        </Octahedron>
      )}
      {type === "torus" && (
        <Torus ref={meshRef as any} args={[1, 0.3, 16, 64]} position={position} scale={scale}>
          <meshBasicMaterial color={color} wireframe transparent opacity={0.3} />
        </Torus>
      )}
    </Float>
  );
}

// ============================================================
// HOLOGRAPHIC RINGS (rotating at angles)
// ============================================================
function HoloRings({
  position,
  scale = 1,
  color = "#00d4ff",
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.z = t * 0.2;
    groupRef.current.rotation.y = t * 0.15;
    groupRef.current.children.forEach((child, i) => {
      child.rotation.x = t * (0.3 + i * 0.1);
    });
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <Torus args={[1.5, 0.015, 8, 100]}>
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </Torus>
      <Torus args={[1.8, 0.012, 8, 100]} rotation={[Math.PI / 3, 0, 0]}>
        <meshBasicMaterial color="#a855f7" transparent opacity={0.35} />
      </Torus>
      <Torus args={[2.1, 0.01, 8, 100]} rotation={[Math.PI / 2, 0, Math.PI / 4]}>
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </Torus>
    </group>
  );
}

// ============================================================
// PARTICLE FIELD (stars / dust)
// ============================================================
function ParticleField({ count = 1500 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Distribute in a sphere
      const r = 8 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.02;
    pointsRef.current.rotation.x = t * 0.01;
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#00d4ff"
        size={0.04}
        sizeAttenuation
        depthWrite={false}
        opacity={0.7}
      />
    </Points>
  );
}

// ============================================================
// MOVING LIGHT BEAMS (cone-shaped volumetric-ish lights)
// ============================================================
function LightBeams() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * 0.3 + i) * 0.3;
      c.position.x = Math.sin(t * 0.2 + i * 2) * 4;
    });
  });
  return (
    <group ref={groupRef}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 5, -8]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[3, 12, 32, 1, true]} />
          <meshBasicMaterial
            color={i === 1 ? "#a855f7" : "#00d4ff"}
            transparent
            opacity={0.04}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

// ============================================================
// MOUSE PARALLAX CAMERA RIG
// ============================================================
function CameraRig() {
  const { camera } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 0, 8));
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Smooth parallax based on mouse + slow auto-drift
    const targetX = state.pointer.x * 2 + Math.sin(t * 0.1) * 0.5;
    const targetY = -state.pointer.y * 1.5 + Math.cos(t * 0.15) * 0.3;
    targetRef.current.set(targetX, targetY, 8);
    // Lerp the camera toward the target
    camera.position.lerp(targetRef.current, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

// ============================================================
// AMBIENT GLOW SPHERE (deep background blue tint)
// ============================================================
function AmbientGlow() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const s = 1 + Math.sin(t * 0.5) * 0.05;
    meshRef.current.scale.set(s, s, s);
  });
  return (
    <mesh ref={meshRef} position={[0, 0, -10]}>
      <sphereGeometry args={[8, 32, 32]} />
      <meshBasicMaterial
        color="#0a1838"
        transparent
        opacity={0.5}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

// ============================================================
// DYNAMIC LIGHTS
// ============================================================
function DynamicLights() {
  const light1Ref = useRef<THREE.PointLight>(null);
  const light2Ref = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (light1Ref.current) {
      light1Ref.current.position.x = Math.sin(t * 0.5) * 6;
      light1Ref.current.position.y = Math.cos(t * 0.4) * 4;
    }
    if (light2Ref.current) {
      light2Ref.current.position.x = Math.cos(t * 0.6) * 5;
      light2Ref.current.position.z = Math.sin(t * 0.5) * 4 + 2;
    }
  });
  return (
    <>
      <ambientLight intensity={0.4} color="#1a2a5e" />
      <pointLight
        ref={light1Ref}
        position={[5, 5, 5]}
        intensity={80}
        color="#00d4ff"
        distance={25}
        decay={2}
      />
      <pointLight
        ref={light2Ref}
        position={[-5, -3, 3]}
        intensity={60}
        color="#a855f7"
        distance={25}
        decay={2}
      />
      <directionalLight position={[0, 5, 5]} intensity={0.5} color="#ffffff" />
    </>
  );
}

// ============================================================
// MAIN SCENE
// ============================================================
function Scene() {
  return (
    <>
      <DynamicLights />
      <AmbientGlow />
      <CameraRig />

      {/* Floating glass spheres - main focal points */}
      <GlassSphere position={[-3.5, 1.5, -2]} scale={1.2} color="#00d4ff" speed={0.8} />
      <GlassSphere position={[3.8, -0.8, -1]} scale={0.9} color="#a855f7" speed={1.1} />
      <GlassSphere position={[0.5, 2.5, -4]} scale={0.7} color="#10b981" speed={0.9} />
      <GlassSphere position={[-1.8, -2, -3]} scale={0.6} color="#00d4ff" speed={1.3} />

      {/* Wireframe geometric objects */}
      <WireframeObject position={[2.5, 2, -2]} type="ico" scale={0.8} color="#00d4ff" speed={0.7} />
      <WireframeObject position={[-2.8, -1.5, -1]} type="octa" scale={0.7} color="#a855f7" speed={1} />
      <WireframeObject position={[4.5, 1, -3]} type="torus" scale={0.5} color="#00d4ff" speed={1.2} />
      <WireframeObject position={[-4.2, 0.5, -2]} type="ico" scale={0.5} color="#10b981" speed={0.9} />

      {/* Holographic rings */}
      <HoloRings position={[0, 0, -3]} scale={1.2} color="#00d4ff" />
      <HoloRings position={[5.5, -2, -5]} scale={0.7} color="#a855f7" />
      <HoloRings position={[-5, 2, -4]} scale={0.6} color="#00d4ff" />

      {/* Particle field */}
      <ParticleField count={1200} />

      {/* Sparkles (drei helper - small twinkling points) */}
      <Sparkles count={80} scale={12} size={3} speed={0.4} color="#00d4ff" opacity={0.6} />
      <Sparkles count={40} scale={10} size={5} speed={0.3} color="#a855f7" opacity={0.5} />

      {/* Light beams */}
      <LightBeams />

      {/* Distant stars for depth */}
      <Stars radius={50} depth={30} count={1500} factor={3} saturation={0} fade speed={0.5} />
    </>
  );
}

// ============================================================
// FALLBACK (shown while Three.js loads)
// ============================================================
function SceneFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
    </div>
  );
}

// ============================================================
// MAIN EXPORTED COMPONENT
// ============================================================
export function ThreeDBackground() {
  // Always render FallbackCanvas on SSR + first client render,
  // then swap to 3D after mount to avoid hydration mismatch.
  const isClient = useSyncExternalStore(noopSubscribe, getTrue, getFalse);

  // External store that tracks whether the tab is visible.
  const isTabVisible = useSyncExternalStore(subscribeTabVisibility, getTabVisible, getTrue);

  // Low-power device detection (client-only, computed once after hydration)
  const isLowPower = useSyncExternalStore(noopSubscribe, getLowPower, getFalse);

  if (!isClient || !isTabVisible || isLowPower) {
    // Fallback to the canvas-based background during SSR / hydration / low-power
    return <FallbackCanvas />;
  }

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 55 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        dpr={[1, 1.8]}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* Grid overlay for extra "Jarvis" feel */}
      <div
        className="absolute inset-0 grid-bg opacity-30 radial-fade pointer-events-none"
        style={{
          maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
        }}
      />

      {/* Vignette to keep content readable */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 0%, rgba(5,8,22,0.55) 100%)",
        }}
      />
    </div>
  );
}

// ============================================================
// FALLBACK: lightweight canvas particle field
// (used on low-power devices or when 3D is disabled)
// ============================================================
function FallbackCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    interface Particle {
      x: number; y: number; vx: number; vy: number; size: number; hue: number; alpha: number;
    }
    let particles: Particle[] = [];

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx!.scale(dpr, dpr);
      const count = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 25000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        size: Math.random() * 1.5 + 0.3,
        hue: Math.random() > 0.5 ? 190 : 280,
        alpha: Math.random() * 0.5 + 0.2,
      }));
    }

    function draw() {
      if (!ctx || !canvas) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);
      const mx = (mouseRef.current.x - 0.5) * 20;
      const my = (mouseRef.current.y - 0.5) * 20;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        ctx!.beginPath();
        ctx!.arc(p.x + mx * 0.1, p.y + my * 0.1, p.size, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(${p.hue}, 95%, 70%, ${p.alpha})`;
        ctx!.fill();
      });
      raf = requestAnimationFrame(draw);
    }

    function onMouseMove(e: MouseEvent) {
      mouseRef.current.x = e.clientX / window.innerWidth;
      mouseRef.current.y = e.clientY / window.innerHeight;
    }
    function onVis() {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-background pointer-events-none">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div
        className="absolute inset-0 grid-bg opacity-30 radial-fade pointer-events-none"
        style={{
          maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
        }}
      />
    </div>
  );
}
