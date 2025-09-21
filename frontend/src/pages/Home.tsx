import React, { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiGift, FiShoppingBag } from 'react-icons/fi'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, PerspectiveCamera, Float, MeshDistortMaterial, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import WalletConnector from '../components/WalletConnector'
import { useWallet } from '../contexts/WalletContext'
import CosmicParticles from '../components/CosmicParticles'

// 3D Card component with glow effect
const GiftCard3D = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, color = '#8b5cf6' }) => {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [clicked, setClicked] = useState(false)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005
      meshRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.05
      
      if (hovered) {
        meshRef.current.scale.lerp(new THREE.Vector3(scale * 1.2, scale * 1.2, scale * 1.2), 0.1)
      } else if (clicked) {
        meshRef.current.scale.lerp(new THREE.Vector3(scale * 1.5, scale * 1.5, scale * 1.5), 0.1)
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1)
      }
    }
  })
  
  return (
    <group>
      {/* Glow effect */}
      <mesh
        position={position}
        rotation={rotation}
        scale={[scale * 1.2, scale * 1.2, scale * 0.1]}
      >
        <boxGeometry args={[3, 2, 0.05]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.3} 
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Main card */}
      <mesh
        ref={meshRef}
        position={position}
        rotation={rotation}
        onClick={() => setClicked(!clicked)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[3, 2, 0.1]} />
        <MeshDistortMaterial 
          color={color} 
          speed={3} 
          distort={hovered ? 0.4 : 0.2} 
          radius={1} 
          metalness={0.9}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </group>
  )
}

// Floating text component with glow
const FloatingText = ({ text, position, size = 0.5, color = '#ffffff', glowColor = '#8b5cf6' }) => {
  const textRef = useRef()
  const glowRef = useRef()
  
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (textRef.current) {
      textRef.current.position.y += Math.sin(t) * 0.002
      textRef.current.rotation.y = Math.sin(t * 0.3) * 0.1
    }
    if (glowRef.current) {
      glowRef.current.material.opacity = 0.5 + Math.sin(t * 2) * 0.2
    }
  })
  
  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group>
        {/* Glow effect */}
        <mesh ref={glowRef} position={position}>
          <planeGeometry args={[text.length * size * 0.5, size * 1.2]} />
          <meshBasicMaterial 
            color={glowColor} 
            transparent 
            opacity={0.5} 
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        
        {/* Text */}
        <Text
          ref={textRef}
          position={position}
          fontSize={size}
          color={color}
          font="/fonts/Inter-Bold.woff"
          anchorX="center"
          anchorY="middle"
        >
          {text}
        </Text>
      </group>
    </Float>
  )
}

// 3D Scene
const Scene = () => {
  return (
    <>
      <color attach="background" args={['#050816']} />
      <fog attach="fog" args={['#050816', 5, 20]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <spotLight position={[0, 10, 0]} intensity={0.5} penumbra={1} />
      
      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        autoRotate 
        autoRotateSpeed={0.5}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 2}
      />
      
      {/* Main 3D elements */}
      <GiftCard3D position={[0, 0, 0]} />
      <FloatingText text="Cardano" position={[-2.5, 2.5, 0]} size={0.6} color="#ffffff" glowColor="#a855f7" />
      <FloatingText text="Gift Cards" position={[2.5, 2.5, 0]} size={0.6} color="#ffffff" glowColor="#ec4899" />
      
      <FloatingText text="Secure" position={[-4, -2, 0]} size={0.4} color="#f0abfc" glowColor="#a855f7" />
      <FloatingText text="Transparent" position={[0, -2, 0]} size={0.4} color="#f0abfc" glowColor="#a855f7" />
      <FloatingText text="Programmable" position={[4, -2, 0]} size={0.4} color="#f0abfc" glowColor="#a855f7" />
      
      {/* Cosmic particles background */}
      <CosmicParticles count={3000} color="#88ccff" size={0.03} />
    </>
  )
}

const Home: React.FC = () => {
  const { isConnected } = useWallet()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-black text-white overflow-hidden relative">
      {/* 3D Canvas Background */}
      <div className="absolute inset-0 z-0">
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 10], fov: 50 }}>
          <Scene />
        </Canvas>
      </div>
      
      {/* Content */}
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="text-center mb-16 backdrop-blur-sm bg-black/30 p-8 rounded-2xl transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 animate-pulse">
            Cardano Gift Cards
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            Experience the future of gift-giving with blockchain-powered NFT gift cards on Cardano.
            Secure, transparent, and programmable.
          </p>

          {!isConnected ? (
            <WalletConnector />
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/mint"
                className="inline-flex items-center px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-all duration-300 transform hover:scale-110 hover:shadow-lg hover:shadow-purple-500/50 hover:translate-y-[-5px]"
              >
                <FiGift className="mr-2" />
                Mint Gift Card
              </Link>
              <Link
                to="/redeem"
                className="inline-flex items-center px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-all duration-300 transform hover:scale-110 hover:shadow-lg hover:shadow-gray-500/50 hover:translate-y-[-5px]"
              >
                <FiShoppingBag className="mr-2" />
                Redeem Gift Card
              </Link>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="p-6 backdrop-blur-sm bg-gray-800/40 rounded-xl transform transition-all duration-500 hover:scale-110 hover:shadow-xl hover:shadow-purple-500/30 hover:bg-gray-800/60 hover:translate-y-[-10px]">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-4">Secure</h3>
            <p className="text-gray-300">
              Powered by Cardano blockchain technology, ensuring your gift cards are secure and tamper-proof.
            </p>
          </div>
          <div className="p-6 backdrop-blur-sm bg-gray-800/40 rounded-xl transform transition-all duration-500 hover:scale-110 hover:shadow-xl hover:shadow-purple-500/30 hover:bg-gray-800/60 hover:translate-y-[-10px]">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-4">Transparent</h3>
            <p className="text-gray-300">
              Track your gift cards on the blockchain. Full visibility of minting, sending, and redemption.
            </p>
          </div>
          <div className="p-6 backdrop-blur-sm bg-gray-800/40 rounded-xl transform transition-all duration-500 hover:scale-110 hover:shadow-xl hover:shadow-purple-500/30 hover:bg-gray-800/60 hover:translate-y-[-10px]">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-4">Programmable</h3>
            <p className="text-gray-300">
              Smart contracts ensure secure redemption and protect both senders and recipients.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home