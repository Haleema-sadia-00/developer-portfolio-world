import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { Project } from '../data/projects';
import type { CameraState } from '../lib/camera';
import type { Theme } from '../lib/theme';

export interface SceneProps {
  projects: Project[];
  selectedId: string | null;
  onSelect: (project: Project) => void;
  theme: Theme;
  reducedMotion: boolean;
  cameraState: React.RefObject<CameraState>;
  onReady: () => void;
}

const palette = {
  dark: {
    skyTop: '#3b2168',
    skyBottom: '#73224c',
    fog: '#211334',
    island: '#2a2138',
    islandTop: '#3a2d4d',
    rock: '#241b33',
    desk: '#4a3358',
    frame: '#1f1830',
    particle: '#f9a8c9',
    ambient: 0.65,
    sun: 1.5,
  },
  light: {
    skyTop: '#bfe3ff',
    skyBottom: '#fde7f1',
    fog: '#f3e4ef',
    island: '#e9def2',
    islandTop: '#f7eef5',
    rock: '#cbb8dd',
    desk: '#8a6aa8',
    frame: '#ffffff',
    particle: '#d4286a',
    ambient: 0.95,
    sun: 1.9,
  },
} as const;

function SkyDome({ theme }: { theme: Theme }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color(palette[theme].skyTop) },
          bottom: { value: new THREE.Color(palette[theme].skyBottom) },
        },
        vertexShader:
          'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader:
          'varying vec3 vP; uniform vec3 top; uniform vec3 bottom; void main(){ float h = normalize(vP).y * 0.5 + 0.5; gl_FragColor = vec4(mix(bottom, top, pow(h, 1.2)), 1.0); }',
      }),
    [theme],
  );
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[42, 24, 16]} />
    </mesh>
  );
}

function Particles({ theme, reducedMotion }: { theme: Theme; reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const sprite = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);
  const positions = useMemo(() => {
    const count = 800;
    const arr = new Float32Array(count * 3);
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < count; i++) {
      const r = 9 + rand() * 14;
      const theta = rand() * Math.PI * 2;
      const y = -4 + rand() * 13;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(theta) * r - 4;
    }
    return arr;
  }, []);
  useFrame((_, delta) => {
    if (ref.current && !reducedMotion) ref.current.rotation.y += delta * 0.012;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        alphaTest={0.01}
        size={0.14}
        color={palette[theme].particle}
        transparent
        opacity={theme === 'dark' ? 0.85 : 0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function Glyph({ id, accent }: { id: string; accent: string }) {
  const mat = (
    <meshStandardMaterial
      color={accent}
      emissive={accent}
      emissiveIntensity={0.75}
      roughness={0.35}
    />
  );
  switch (id) {
    case 'task-board':
      return (
        <group position={[0, 0.08, 0.09]}>
          {[-0.3, 0, 0.3].map((x, i) => (
            <mesh key={x} position={[x, 0.12 - i * 0.14, 0]}>
              <boxGeometry args={[0.22, 0.62 - i * 0.16, 0.05]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case 'storefront':
      return (
        <group position={[0, 0.02, 0.09]}>
          <RoundedBox args={[0.62, 0.66, 0.06]} radius={0.05} position={[0, -0.08, 0]}>
            {mat}
          </RoundedBox>
          <mesh position={[0, 0.28, 0]}>
            <torusGeometry args={[0.2, 0.04, 10, 28, Math.PI]} />
            {mat}
          </mesh>
        </group>
      );
    case 'tapmate':
      return (
        <group position={[0, 0.05, 0.09]}>
          <RoundedBox args={[0.42, 0.82, 0.06]} radius={0.06}>
            {mat}
          </RoundedBox>
          <mesh position={[0, -0.3, 0.05]}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
          </mesh>
        </group>
      );
    case 'agent-control-room':
      return (
        <group position={[0, 0.05, 0.09]}>
          <RoundedBox args={[0.62, 0.48, 0.06]} radius={0.1}>
            {mat}
          </RoundedBox>
          {[-0.16, 0.16].map((x) => (
            <mesh key={x} position={[x, 0.05, 0.06]}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshStandardMaterial color="#121016" emissive="#ffffff" emissiveIntensity={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
            {mat}
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            {mat}
          </mesh>
        </group>
      );
    case 'mcp-server-kit':
      return (
        <group position={[0, 0.05, 0.09]}>
          {[-0.3, 0, 0.3].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <boxGeometry args={[0.68, 0.2, 0.05]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    default:
      return (
        <mesh position={[0, 0.08, 0.12]} rotation={[0.5, 0.7, 0]}>
          <boxGeometry args={[0.52, 0.52, 0.52]} />
          {mat}
        </mesh>
      );
  }
}

interface PortalProps {
  project: Project;
  position: [number, number, number];
  selected: boolean;
  reducedMotion: boolean;
  theme: Theme;
  onSelect: (project: Project) => void;
}

function Portal({ project, position, selected, reducedMotion, theme, onSelect }: PortalProps) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const target = hovered || selected ? 1.14 : 1;
    const s = THREE.MathUtils.damp(g.scale.x, target, 8, delta);
    g.scale.setScalar(s);
    if (!reducedMotion) {
      g.rotation.y = Math.sin(state.clock.elapsedTime * 0.6 + position[0]) * 0.08;
      if (ring.current) ring.current.rotation.z += delta * (selected ? 0.9 : 0.25);
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.6} rotationIntensity={0.12} floatIntensity={0.55}>
      <group
        ref={group}
        position={position}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[1.18, 1.5, 0.1]} radius={0.09} castShadow>
          <meshStandardMaterial
            color={palette[theme].frame}
            roughness={0.32}
            metalness={0.25}
            emissive={project.accent}
            emissiveIntensity={selected ? 0.34 : hovered ? 0.2 : 0.07}
          />
        </RoundedBox>
        <Glyph id={project.id} accent={project.accent} />
        <mesh position={[0, -0.52, 0.09]}>
          <boxGeometry args={[0.72, 0.09, 0.04]} />
          <meshStandardMaterial
            color={project.accent}
            emissive={project.accent}
            emissiveIntensity={0.55}
          />
        </mesh>
        <mesh ref={ring} position={[0, 0, -0.1]}>
          <torusGeometry args={[1.02, 0.022, 10, 64]} />
          <meshStandardMaterial
            color={project.accent}
            emissive={project.accent}
            emissiveIntensity={selected ? 1.15 : 0.55}
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>
    </Float>
  );
}

function Island({ theme, reducedMotion }: { theme: Theme; reducedMotion: boolean }) {
  const rings = useRef<THREE.Group>(null);
  const c = palette[theme];
  useFrame((_, delta) => {
    if (rings.current && !reducedMotion) rings.current.rotation.y += delta * 0.05;
  });
  const codeBars: Array<[number, number, number, string]> = [
    [-0.34, 0.2, 0.42, '#f472a0'],
    [-0.22, 0.08, 0.66, '#38bdf8'],
    [-0.3, -0.04, 0.5, '#a78bfa'],
    [-0.16, -0.16, 0.78, '#34d399'],
    [-0.36, -0.28, 0.38, '#fbbf24'],
  ];
  return (
    <group>
      {/* island body */}
      <mesh position={[0, -1.55, 0]} receiveShadow>
        <cylinderGeometry args={[3.35, 2.25, 1.15, 40]} />
        <meshStandardMaterial color={c.island} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.96, 0]} receiveShadow>
        <cylinderGeometry args={[3.38, 3.38, 0.09, 40]} />
        <meshStandardMaterial color={c.islandTop} roughness={0.7} />
      </mesh>
      <mesh position={[0, -2.95, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[2.2, 1.7, 32]} />
        <meshStandardMaterial color={c.rock} roughness={0.95} flatShading />
      </mesh>
      {/* soft fake shadow */}
      <mesh position={[0, -4.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.1, 36]} />
        <meshBasicMaterial color="#000000" transparent opacity={theme === 'dark' ? 0.3 : 0.14} />
      </mesh>
      {/* orbiting rings */}
      <group ref={rings} position={[0, -0.7, 0]}>
        <mesh rotation={[Math.PI / 2.25, 0, 0.35]}>
          <torusGeometry args={[4.15, 0.025, 8, 96]} />
          <meshStandardMaterial color="#d4286a" emissive="#d4286a" emissiveIntensity={0.7} />
        </mesh>
        <mesh rotation={[Math.PI / 1.85, 0, -0.3]}>
          <torusGeometry args={[4.55, 0.018, 8, 96]} />
          <meshStandardMaterial color="#1c7abc" emissive="#1c7abc" emissiveIntensity={0.7} />
        </mesh>
      </group>
      {/* desk */}
      <mesh position={[0, -0.38, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 0.13, 1.15]} />
        <meshStandardMaterial color={c.desk} roughness={0.55} />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, -0.72, 0.25]} castShadow>
          <boxGeometry args={[0.12, 0.58, 0.95]} />
          <meshStandardMaterial color={c.desk} roughness={0.6} />
        </mesh>
      ))}
      {/* main monitor with code bars */}
      <group position={[-0.25, 0.28, -0.05]} rotation={[-0.06, 0.1, 0]}>
        <RoundedBox args={[1.45, 0.92, 0.07]} radius={0.04} castShadow>
          <meshStandardMaterial color="#171221" roughness={0.35} metalness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.32, 0.8]} />
          <meshStandardMaterial color="#221838" emissive="#2c1e4d" emissiveIntensity={0.75} />
        </mesh>
        {codeBars.map(([x, y, w, color]) => (
          <mesh key={`${x}-${y}`} position={[x + w / 2 - 0.3, y, 0.06]}>
            <boxGeometry args={[w, 0.055, 0.012]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
          </mesh>
        ))}
        <mesh position={[0, -0.58, 0]}>
          <boxGeometry args={[0.14, 0.28, 0.08]} />
          <meshStandardMaterial color="#171221" roughness={0.4} />
        </mesh>
      </group>
      {/* side monitor */}
      <group position={[1.02, 0.18, 0.02]} rotation={[-0.05, -0.42, 0]}>
        <RoundedBox args={[0.92, 0.66, 0.06]} radius={0.04} castShadow>
          <meshStandardMaterial color="#171221" roughness={0.35} metalness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[0.8, 0.55]} />
          <meshStandardMaterial color="#0f2b3d" emissive="#14405c" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.055]} rotation={[0, 0, 0.6]}>
          <torusGeometry args={[0.17, 0.03, 10, 32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.9} />
        </mesh>
      </group>
      {/* keyboard, mug, books, plant, lamp */}
      <mesh position={[-0.15, -0.28, 0.55]} rotation={[0, 0.06, 0]} castShadow>
        <boxGeometry args={[1.05, 0.05, 0.36]} />
        <meshStandardMaterial color="#2c2138" roughness={0.45} />
      </mesh>
      <mesh position={[0.78, -0.2, 0.62]} castShadow>
        <cylinderGeometry args={[0.11, 0.09, 0.22, 20]} />
        <meshStandardMaterial color="#d4286a" roughness={0.4} />
      </mesh>
      {[
        ['#1c7abc', -1.55, -0.82, 0.55],
        ['#d4286a', -1.5, -0.68, 0.5],
        ['#fbbf24', -1.58, -0.54, 0.58],
      ].map(([color, x, y, z]) => (
        <mesh key={String(color)} position={[Number(x), Number(y), Number(z)]} castShadow>
          <boxGeometry args={[0.55, 0.13, 0.4]} />
          <meshStandardMaterial color={String(color)} roughness={0.6} />
        </mesh>
      ))}
      <group position={[1.85, -0.92, 0.65]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.18, 0.36, 18]} />
          <meshStandardMaterial color="#b4547a" roughness={0.65} />
        </mesh>
        {[
          [0, 0.45, 0, 0.34],
          [-0.24, 0.3, 0.08, 0.24],
          [0.24, 0.32, -0.05, 0.26],
        ].map(([x, y, z, r]) => (
          <mesh key={`${x}-${y}`} position={[x, y, z]} castShadow>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color="#2f9e6e" roughness={0.8} flatShading />
          </mesh>
        ))}
      </group>
      <group position={[-1.75, -0.92, -0.35]}>
        <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0.35]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 1.05, 10]} />
          <meshStandardMaterial color="#3a2d4d" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0.36, 1.02, 0]}>
          <sphereGeometry args={[0.17, 20, 20]} />
          <meshStandardMaterial color="#ffd9a0" emissive="#ffb35c" emissiveIntensity={1.6} />
        </mesh>
        <pointLight position={[0.4, 1.05, 0.25]} intensity={6} distance={6} color="#ffb35c" />
      </group>
      {/* chair */}
      <group position={[0.15, -0.92, 1.35]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.72, 0.1, 0.66]} />
          <meshStandardMaterial color="#7c3aed" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.95, -0.3]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.7, 0.95, 0.1]} />
          <meshStandardMaterial color="#7c3aed" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.42, 10]} />
          <meshStandardMaterial color="#2c2138" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>
      {/* floating code chips */}
      {[
        [-2.5, 1.15, 0.9, '#38bdf8'],
        [2.55, 1.5, 0.7, '#f472a0'],
        [-2.9, 0.15, -0.4, '#34d399'],
        [3.0, 0.35, -0.6, '#fbbf24'],
      ].map(([x, y, z, color], i) => (
        <Float
          key={String(color)}
          speed={reducedMotion ? 0 : 2 + i * 0.3}
          floatIntensity={0.8}
          rotationIntensity={0.25}
        >
          <RoundedBox
            args={[0.52, 0.3, 0.07]}
            radius={0.05}
            position={[Number(x), Number(y), Number(z)]}
            rotation={[0.15, Number(x) > 0 ? -0.4 : 0.4, 0.08]}
          >
            <meshStandardMaterial
              color={String(color)}
              emissive={String(color)}
              emissiveIntensity={0.45}
              roughness={0.4}
            />
          </RoundedBox>
        </Float>
      ))}
    </group>
  );
}

function CameraRig({
  cameraState,
  reducedMotion,
}: {
  cameraState: React.RefObject<CameraState>;
  reducedMotion: boolean;
}) {
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0.7, 0), []);
  useFrame((state, delta) => {
    const cam = state.camera;
    const aspect = state.size.width / Math.max(1, state.size.height);
    const narrow = aspect < 1;
    const target = cameraState.current;
    const px = reducedMotion ? 0 : state.pointer.x * 0.85;
    const py = reducedMotion ? 0 : state.pointer.y * 0.45;
    const tx = (narrow ? 0 : target.x) + px;
    const ty = target.y + py;
    const tz = target.z * (narrow ? 1.42 : 1);
    const k = reducedMotion ? 1 : Math.min(1, delta * 2.6);
    cam.position.x += (tx - cam.position.x) * k;
    cam.position.y += (ty - cam.position.y) * k;
    cam.position.z += (tz - cam.position.z) * k;
    lookTarget.set(narrow ? 0 : target.lookX, target.lookY, 0);
    cam.lookAt(lookTarget);
  });
  return null;
}

function World(props: SceneProps) {
  const { projects, selectedId, onSelect, theme, reducedMotion } = props;
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const xFactor = THREE.MathUtils.clamp(aspect / 1.55, 0.4, 1);
  const angles = [-1.05, -0.63, -0.21, 0.21, 0.63, 1.05];
  const c = palette[theme];
  return (
    <>
      <fog attach="fog" args={[c.fog, 15, 34]} />
      <SkyDome theme={theme} />
      <ambientLight intensity={c.ambient} />
      <directionalLight
        position={[6, 9, 7]}
        intensity={c.sun}
        castShadow={aspect >= 0.8}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <pointLight position={[-7, 3.5, 4]} intensity={14} distance={20} color="#d4286a" />
      <pointLight position={[7, 2.5, -3]} intensity={11} distance={20} color="#1c7abc" />
      <Particles theme={theme} reducedMotion={reducedMotion} />
      <Island theme={theme} reducedMotion={reducedMotion} />
      {projects.map((project, i) => {
        const a = angles[i] ?? 0;
        const x = Math.sin(a) * 5.7 * xFactor;
        const z = -Math.cos(a) * 2.7 + 0.75;
        const y = 2.75 - Math.abs(a) * 1.25;
        return (
          <Portal
            key={project.id}
            project={project}
            position={[x, y, z]}
            selected={selectedId === project.id}
            reducedMotion={reducedMotion}
            theme={theme}
            onSelect={onSelect}
          />
        );
      })}
      <CameraRig cameraState={props.cameraState} reducedMotion={reducedMotion} />
    </>
  );
}

/** Caps small-screen rendering at ~30fps to save battery and CPU. */
function FrameLimiter() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = window.setInterval(() => invalidate(), 33);
    return () => window.clearInterval(id);
  }, [invalidate]);
  return null;
}

export default function Scene(props: SceneProps) {
  const isSmall = typeof window !== 'undefined' && window.innerWidth < 768;
  return (
    <Canvas
      className="scene-canvas"
      dpr={isSmall ? [1, 1.25] : [1, 1.75]}
      shadows={!isSmall}
      frameloop={isSmall ? 'demand' : 'always'}
      gl={{ antialias: !isSmall, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [-0.5, 3.35, 11.5], fov: 45, near: 0.1, far: 80 }}
      onCreated={() => props.onReady()}
      aria-label="Interactive 3D developer island with clickable project portals"
      role="img"
    >
      {isSmall && <FrameLimiter />}
      <World {...props} />
    </Canvas>
  );
}
