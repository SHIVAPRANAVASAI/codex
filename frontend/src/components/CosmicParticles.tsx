import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Points, PointMaterial } from '@react-three/drei';

interface CosmicParticlesProps {
  count?: number;
  color?: string;
  size?: number;
}

const CosmicParticles: React.FC<CosmicParticlesProps> = ({
  count = 2000, // Reduced default count for better performance
  color = '#88ccff',
  size = 0.02
}) => {
  const ref = useRef<THREE.Points>(null);

  // Generate random positions for particles - memoized for performance
  const positions = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 10;     // X
      positions[i3 + 1] = (Math.random() - 0.5) * 10; // Y
      positions[i3 + 2] = (Math.random() - 0.5) * 10; // Z
    }
    return positions;
  }, [count]);

  // Pre-create the alpha map texture for better performance
  const alphaMap = useMemo(() => {
    const texture = new THREE.DataTexture(
      Uint8Array.from([255]),
      1,
      1,
      THREE.AlphaFormat,
      THREE.UnsignedByteType
    );
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Optimize animation with reduced rotation speed
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.getElapsedTime() * 0.03;
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        color={color}
        size={size}
        sizeAttenuation
        depthWrite={false}
        alphaMap={alphaMap}
      />
    </Points>
  );
};

export default CosmicParticles;