import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

interface GiftCard3DProps {
  position?: [number, number, number]
  rotation?: [number, number, number]
}

const GiftCard3D: React.FC<GiftCard3DProps> = ({ 
  position = [0, 0, 0],
  rotation = [0, 0, 0]
}) => {
  const meshRef = useRef<THREE.Mesh>(null)

  // Animate the card
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1
    }
  })

  return (
    <group position={new THREE.Vector3(...position)} rotation={new THREE.Euler(...rotation)}>
      {/* Card Base */}
      <RoundedBox
        ref={meshRef}
        args={[3.4, 2.1, 0.05]} // Standard credit card ratio
        radius={0.1}
        smoothness={4}
      >
        <meshPhongMaterial
          color="#0033AD"
          specular={new THREE.Color('#FFFFFF')}
          shininess={100}
          transparent
          opacity={0.9}
        />
      </RoundedBox>

      {/* Card Text */}
      <Text
        position={[0, 0.2, 0.03]}
        fontSize={0.2}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
      >
        GIFT CARD
      </Text>

      <Text
        position={[0, -0.2, 0.03]}
        fontSize={0.15}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
      >
        Cardano NFT
      </Text>
    </group>
  )
}

export default GiftCard3D