'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  ContactShadows,
  Billboard,
  useTexture,
  useGLTF,
  Center,
  Float,
  Sparkles,
} from '@react-three/drei';
import * as THREE from 'three';
import type { Pokemon, PokemonType } from '@/lib/types';

const TYPE_COLORS: Record<PokemonType, string> = {
  normal: '#a8a878', fire: '#f08030', water: '#6890f0', electric: '#f8d030',
  grass: '#78c850', ice: '#98d8d8', fighting: '#c03028', poison: '#a040a0',
  ground: '#e0c068', flying: '#a890f0', psychic: '#f85888', bug: '#a8b820',
  rock: '#b8a038', ghost: '#705898', dragon: '#7038f8', dark: '#705848',
  steel: '#b8b8d0', fairy: '#ee99ac',
};

function PokemonBillboard({ url }: { url: string }) {
  const texture = useTexture(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  return (
    <Float speed={1.4} rotationIntensity={0} floatIntensity={0.35} floatingRange={[-0.05, 0.1]}>
      <Billboard position={[0, 1.6, 0]}>
        <mesh castShadow>
          <planeGeometry args={[2.6, 2.6]} />
          <meshStandardMaterial
            map={texture}
            transparent
            alphaTest={0.05}
            roughness={0.7}
            metalness={0}
          />
        </mesh>
      </Billboard>
    </Float>
  );
}

function PokemonMesh({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return (
    <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.25} floatingRange={[-0.05, 0.08]}>
      <Center position={[0, 1.4, 0]} disableY>
        <primitive object={scene} scale={2.2} />
      </Center>
    </Float>
  );
}

function Platform({ color }: { color: string }) {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.4, 0.3, 48]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <cylinderGeometry args={[2.05, 2.05, 0.05, 48]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.6} />
      </mesh>
    </group>
  );
}

function GroundFloor({ color }: { color: string }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.21, 0]} receiveShadow>
      <circleGeometry args={[12, 64]} />
      <meshStandardMaterial color={color} roughness={1} metalness={0} />
    </mesh>
  );
}

interface Props {
  pokemon: Pokemon;
  modelUrl?: string;
}

export function ArenaScene({ pokemon, modelUrl }: Props) {
  const primary = TYPE_COLORS[pokemon.types[0]] ?? '#8888aa';
  const url = pokemon.sprites.official ?? pokemon.sprites.default;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4, 3.5, 5], fov: 42 }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#0f1320']} />
      <fog attach="fog" args={['#0f1320', 9, 22]} />

      <ambientLight intensity={0.45} />
      <hemisphereLight args={[primary, '#1a1f2e', 0.5]} />
      <directionalLight
        position={[5, 9, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <pointLight position={[-3, 2, -3]} intensity={0.6} color={primary} />

      <GroundFloor color="#0a0d18" />
      <Platform color={primary} />

      <Suspense fallback={null}>
        {modelUrl ? <PokemonMesh url={modelUrl} /> : <PokemonBillboard url={url} />}
      </Suspense>

      <Sparkles count={40} scale={[6, 4, 6]} size={3} speed={0.4} color={primary} />
      <ContactShadows position={[0, 0.12, 0]} opacity={0.55} blur={2.4} scale={6} far={4} />

      <OrbitControls
        enablePan={false}
        minDistance={3.5}
        maxDistance={11}
        minPolarAngle={0.3}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, 1.6, 0]}
        autoRotate
        autoRotateSpeed={0.6}
      />
    </Canvas>
  );
}
