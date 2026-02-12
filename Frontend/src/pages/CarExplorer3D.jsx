import { useState, useRef, Suspense, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Html, Environment, ContactShadows, Float, PresentationControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../utils/api'

// Car parts data with educational content
const CAR_PARTS = {
  engine: {
    name: 'Engine',
    icon: '⚡',
    position: [0, 0.5, 0.8],
    explodedPosition: [0, 1.5, 2.5],
    color: '#e50914',
    description: 'The heart of the car. Converts fuel into mechanical power through controlled explosions.',
    specs: ['Displacement', 'Cylinders', 'Horsepower', 'Torque'],
    learnMore: {
      beginner: 'Think of the engine as the "heart" of the car. It pumps power to make wheels turn!',
      intermediate: 'Internal combustion engines use 4-stroke cycles: Intake, Compression, Power, Exhaust.',
      advanced: 'Modern engines use variable valve timing (VVT), direct injection, and turbocharging for optimal efficiency and power.'
    }
  },
  turbo: {
    name: 'Turbocharger',
    icon: '🌀',
    position: [0.4, 0.4, 0.9],
    explodedPosition: [1.5, 1.2, 2.8],
    color: '#ff6b35',
    description: 'Forces more air into the engine, dramatically increasing power output.',
    specs: ['Boost Pressure', 'Compressor Size', 'Spool Time'],
    learnMore: {
      beginner: 'A turbo is like a super-powered fan that pushes extra air into the engine!',
      intermediate: 'Turbos use exhaust gases to spin a compressor wheel, forcing more air into cylinders.',
      advanced: 'Twin-scroll turbos separate exhaust pulses for reduced lag. Variable geometry turbos adjust vane angles for optimal boost across RPM range.'
    }
  },
  transmission: {
    name: 'Transmission',
    icon: '⚙️',
    position: [0, 0.3, 0],
    explodedPosition: [0, 0.8, -1.5],
    color: '#3b82f6',
    description: 'Transfers power from engine to wheels, adjusting speed and torque ratios.',
    specs: ['Gear Ratios', 'Type', 'Shift Speed'],
    learnMore: {
      beginner: 'The gearbox helps the car go slow (climbing hills) or fast (highway) using the same engine!',
      intermediate: 'Manual transmissions use a clutch and synchromesh. Automatics use torque converters or dual-clutch systems.',
      advanced: 'DCT (Dual Clutch Transmission) pre-selects the next gear for lightning-fast shifts under 50ms.'
    }
  },
  suspension: {
    name: 'Suspension',
    icon: '🔧',
    position: [0.8, 0.1, 0],
    explodedPosition: [2.5, 0.5, 0],
    color: '#10b981',
    description: 'Absorbs bumps and keeps tires in contact with the road for grip and comfort.',
    specs: ['Type', 'Spring Rate', 'Damping'],
    learnMore: {
      beginner: 'Suspension is like the car\'s "legs" - it absorbs bumps so you don\'t feel them!',
      intermediate: 'Common types include MacPherson strut, double wishbone, and multi-link systems.',
      advanced: 'Adaptive dampers adjust stiffness in real-time using magnetorheological fluid or electronic valves.'
    }
  },
  brakes: {
    name: 'Brakes',
    icon: '🛑',
    position: [0.9, 0.15, 0.6],
    explodedPosition: [2.8, 0.8, 1.8],
    color: '#ef4444',
    description: 'Converts kinetic energy into heat to slow or stop the vehicle.',
    specs: ['Disc Size', 'Caliper Pistons', 'Material'],
    learnMore: {
      beginner: 'Brakes squeeze special pads against spinning discs to slow down - like bicycle brakes!',
      intermediate: 'Disc brakes dissipate heat better than drums. Carbon-ceramic withstands extreme temperatures.',
      advanced: 'Brembo uses 6-piston monoblock calipers for even pressure distribution. CCM discs save up to 50% weight vs steel.'
    }
  },
  exhaust: {
    name: 'Exhaust System',
    icon: '💨',
    position: [0, 0.2, -1],
    explodedPosition: [0, 0.6, -3],
    color: '#6b7280',
    description: 'Routes exhaust gases away, reduces emissions, and creates that signature sound.',
    specs: ['Material', 'Catalytic Converter', 'Sound Level'],
    learnMore: {
      beginner: 'The exhaust is like the car\'s "breathing out" - it removes used gases and makes the vroom sound!',
      intermediate: 'Catalytic converters use platinum/palladium to convert harmful gases into CO2 and water.',
      advanced: 'Active exhaust valves control flow between performance and quiet modes. Titanium systems save 40% weight.'
    }
  },
  wheels: {
    name: 'Wheels & Tires',
    icon: '🛞',
    position: [0.9, 0.15, -0.5],
    explodedPosition: [2.8, 0.5, -1.5],
    color: '#1f2937',
    description: 'The only point of contact with the road. Critical for grip, handling, and ride quality.',
    specs: ['Size', 'Width', 'Tire Compound'],
    learnMore: {
      beginner: 'Tires are like the car\'s "shoes" - different ones for different conditions!',
      intermediate: 'Tire contact patch is about the size of a postcard. Compound affects grip vs longevity trade-off.',
      advanced: 'Performance tires use silica-infused compounds. Forged wheels are 25% lighter than cast for reduced unsprung mass.'
    }
  },
  aero: {
    name: 'Aerodynamics',
    icon: '🌊',
    position: [0, 0.8, -0.8],
    explodedPosition: [0, 2.2, -2],
    color: '#8b5cf6',
    description: 'Shapes airflow around the car for reduced drag and increased downforce.',
    specs: ['Drag Coefficient', 'Downforce', 'Active Elements'],
    learnMore: {
      beginner: 'Aero parts help the car cut through air smoothly, like a dolphin in water!',
      intermediate: 'Wings and splitters create downforce by manipulating air pressure differentials.',
      advanced: 'DRS (Drag Reduction System) can reduce drag by 20%. Ground effect uses underbody venturi tunnels.'
    }
  }
}

// Interactive Car Part Component
function CarPart({ part, partKey, isExploded, isSelected, onClick, isHighlighted }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)

  const position = isExploded ? part.explodedPosition : part.position

  useFrame((state) => {
    if (meshRef.current) {
      if (hovered || isSelected) {
        meshRef.current.scale.lerp({ x: 1.15, y: 1.15, z: 1.15 }, 0.1)
      } else {
        meshRef.current.scale.lerp({ x: 1, y: 1, z: 1 }, 0.1)
      }
    }
  })

  const getGeometry = () => {
    switch (partKey) {
      case 'engine':
        return <boxGeometry args={[0.8, 0.5, 0.6]} />
      case 'turbo':
        return <cylinderGeometry args={[0.15, 0.15, 0.3, 16]} />
      case 'transmission':
        return <boxGeometry args={[0.4, 0.25, 0.6]} />
      case 'suspension':
        return <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
      case 'brakes':
        return <cylinderGeometry args={[0.2, 0.2, 0.08, 32]} />
      case 'exhaust':
        return <cylinderGeometry args={[0.1, 0.08, 1.2, 12]} />
      case 'wheels':
        return <torusGeometry args={[0.25, 0.1, 16, 32]} />
      case 'aero':
        return <boxGeometry args={[1.2, 0.05, 0.3]} />
      default:
        return <sphereGeometry args={[0.2, 32, 32]} />
    }
  }

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick(partKey)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={(e) => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        {getGeometry()}
        <meshStandardMaterial
          color={part.color}
          emissive={hovered || isSelected ? part.color : '#000000'}
          emissiveIntensity={hovered || isSelected ? 0.4 : 0}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      
      {(hovered || isSelected) && (
        <Html position={[0, 0.5, 0]} center distanceFactor={5}>
          <div className="bg-black/90 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/20 whitespace-nowrap">
            <span className="text-white font-semibold text-sm">{part.icon} {part.name}</span>
          </div>
        </Html>
      )}
    </group>
  )
}

// Car Body Shell Component
function CarBody({ isExploded }) {
  const bodyRef = useRef()

  useFrame((state) => {
    if (bodyRef.current && !isExploded) {
      bodyRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.05
    }
  })

  return (
    <group ref={bodyRef}>
      {/* Main body */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.6, 0.5, 3.5]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.9} roughness={0.2} />
      </mesh>
      
      {/* Cabin */}
      <mesh position={[0, 0.75, -0.2]}>
        <boxGeometry args={[1.4, 0.35, 1.8]} />
        <meshStandardMaterial color="#0a0a15" metalness={0.9} roughness={0.1} transparent opacity={0.7} />
      </mesh>

      {/* Hood slope */}
      <mesh position={[0, 0.55, 1.2]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[1.5, 0.1, 1.2]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Headlights */}
      <mesh position={[0.5, 0.45, 1.75]}>
        <boxGeometry args={[0.3, 0.1, 0.05]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[-0.5, 0.45, 1.75]}>
        <boxGeometry args={[0.3, 0.1, 0.05]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>

      {/* Taillights */}
      <mesh position={[0.6, 0.45, -1.75]}>
        <boxGeometry args={[0.25, 0.08, 0.05]} />
        <meshStandardMaterial color="#e50914" emissive="#e50914" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-0.6, 0.45, -1.75]}>
        <boxGeometry args={[0.25, 0.08, 0.05]} />
        <meshStandardMaterial color="#e50914" emissive="#e50914" emissiveIntensity={0.8} />
      </mesh>
    </group>
  )
}

// Main 3D Scene Component
function Scene({ isExploded, selectedPart, onSelectPart, learningMode }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
      <spotLight position={[-10, 10, -10]} angle={0.15} penumbra={1} intensity={0.5} />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#e50914" />

      <PresentationControls
        global
        rotation={[0, 0.3, 0]}
        polar={[-Math.PI / 4, Math.PI / 4]}
        azimuth={[-Math.PI / 4, Math.PI / 4]}
        config={{ mass: 2, tension: 500 }}
        snap={{ mass: 4, tension: 300 }}
      >
        <Float rotationIntensity={0.2} floatIntensity={0.3}>
          <group scale={1.2}>
            <CarBody isExploded={isExploded} />
            
            {Object.entries(CAR_PARTS).map(([key, part]) => (
              <CarPart
                key={key}
                partKey={key}
                part={part}
                isExploded={isExploded}
                isSelected={selectedPart === key}
                onClick={onSelectPart}
                isHighlighted={learningMode}
              />
            ))}
          </group>
        </Float>
      </PresentationControls>

      <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={10} blur={2} />
      <Environment preset="city" />
    </>
  )
}

// Part Info Panel Component
function PartInfoPanel({ part, partKey, learningLevel, car }) {
  if (!part) return null

  const learn = part.learnMore[learningLevel]

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4"
    >
      <div className="flex items-center gap-3">
        <span className="text-4xl">{part.icon}</span>
        <div>
          <h3 className="text-xl font-bold text-white">{part.name}</h3>
          <p className="text-sm text-gray-400">Click to learn more</p>
        </div>
      </div>

      <p className="text-gray-300 text-sm leading-relaxed">{part.description}</p>

      {car && (
        <div className="grid grid-cols-2 gap-2">
          {partKey === 'engine' && car.powerBHP && (
            <div className="bg-white/5 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase">Power</p>
              <p className="text-white font-bold">{car.powerBHP} BHP</p>
            </div>
          )}
          {partKey === 'engine' && car.torqueNm && (
            <div className="bg-white/5 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase">Torque</p>
              <p className="text-white font-bold">{car.torqueNm} Nm</p>
            </div>
          )}
          {partKey === 'transmission' && car.transmission && (
            <div className="bg-white/5 rounded-lg p-3 col-span-2">
              <p className="text-xs text-gray-500 uppercase">Type</p>
              <p className="text-white font-bold">{car.transmission}</p>
            </div>
          )}
        </div>
      )}

      <div className="bg-gradient-to-r from-[var(--cv-accent)]/20 to-transparent rounded-xl p-4 border-l-4 border-[var(--cv-accent)]">
        <p className="text-xs uppercase tracking-wider text-[var(--cv-accent)] mb-2">
          💡 {learningLevel.charAt(0).toUpperCase() + learningLevel.slice(1)} Level
        </p>
        <p className="text-gray-200 text-sm">{learn}</p>
      </div>
    </motion.div>
  )
}

// Control Button Component
function ControlButton({ active, onClick, children, icon }) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-4 py-3 rounded-xl font-medium text-sm transition-all flex items-center gap-2
        ${active 
          ? 'bg-[var(--cv-accent)] text-white shadow-lg shadow-[var(--cv-accent)]/30' 
          : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
        }`}
    >
      {icon && <span>{icon}</span>}
      {children}
    </motion.button>
  )
}

// Main Component
const CarExplorer3D = () => {
  const { id } = useParams()
  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isExploded, setIsExploded] = useState(false)
  const [selectedPart, setSelectedPart] = useState(null)
  const [learningMode, setLearningMode] = useState(true)
  const [learningLevel, setLearningLevel] = useState('beginner')

  useEffect(() => {
    if (id) {
      fetchCar()
    } else {
      setLoading(false)
    }
  }, [id])

  const fetchCar = async () => {
    try {
      const res = await api.get(`/cars/${id}`)
      setCar(res.data)
    } catch (error) {
      console.error('Error fetching car:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050508]">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <Link to={id ? `/cars/${id}` : '/cars'} className="text-gray-400 hover:text-white text-sm flex items-center gap-2 mb-2">
              ← Back to {id ? 'car details' : 'cars'}
            </Link>
            <h1 className="text-3xl font-bold text-white">
              {car ? `${car.brand} ${car.model}` : '3D Car Explorer'}
            </h1>
            <p className="text-gray-400 mt-1">Interactive anatomy & learning experience</p>
          </div>

          <div className="flex items-center gap-3">
            <ControlButton 
              active={isExploded} 
              onClick={() => setIsExploded(!isExploded)}
              icon="💥"
            >
              {isExploded ? 'Assemble' : 'Explode View'}
            </ControlButton>
            <ControlButton 
              active={learningMode} 
              onClick={() => setLearningMode(!learningMode)}
              icon="🎓"
            >
              Learning Mode
            </ControlButton>
          </div>
        </div>
      </div>

      {/* Main 3D Canvas */}
      <div className="h-screen">
        <Canvas
          camera={{ position: [4, 3, 6], fov: 45 }}
          shadows
          gl={{ antialias: true }}
        >
          <Suspense fallback={null}>
            <Scene
              isExploded={isExploded}
              selectedPart={selectedPart}
              onSelectPart={setSelectedPart}
              learningMode={learningMode}
            />
          </Suspense>
          <OrbitControls
            enablePan={false}
            minDistance={4}
            maxDistance={12}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </div>

      {/* Parts Legend */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-6 left-6 z-10"
      >
        <div className="bg-black/70 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Click a part to explore</p>
          <div className="grid grid-cols-4 gap-2">
            {Object.entries(CAR_PARTS).map(([key, part]) => (
              <motion.button
                key={key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedPart(selectedPart === key ? null : key)}
                className={`p-3 rounded-xl text-center transition-all ${
                  selectedPart === key 
                    ? 'bg-[var(--cv-accent)] shadow-lg' 
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <span className="text-2xl block mb-1">{part.icon}</span>
                <span className="text-xs text-white/80">{part.name}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Learning Level Toggle */}
      {learningMode && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-24 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="bg-black/70 backdrop-blur-xl rounded-full p-1 border border-white/10 flex">
            {['beginner', 'intermediate', 'advanced'].map((level) => (
              <button
                key={level}
                onClick={() => setLearningLevel(level)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  learningLevel === level
                    ? 'bg-[var(--cv-accent)] text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Part Info Panel */}
      <AnimatePresence>
        {selectedPart && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-32 right-6 z-10 w-80"
          >
            <PartInfoPanel
              part={CAR_PARTS[selectedPart]}
              partKey={selectedPart}
              learningLevel={learningLevel}
              car={car}
            />
            <button
              onClick={() => setSelectedPart(null)}
              className="absolute -top-2 -right-2 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions Overlay */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: 3, duration: 1 }}
        className="absolute inset-0 pointer-events-none flex items-center justify-center z-20"
      >
        <div className="bg-black/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 text-center">
          <p className="text-white text-lg font-medium mb-2">🎮 Drag to rotate • Scroll to zoom</p>
          <p className="text-gray-400 text-sm">Click on colored parts to learn about them</p>
        </div>
      </motion.div>
    </div>
  )
}

export default CarExplorer3D


