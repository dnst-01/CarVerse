import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

// Garage Stats Component
function GarageStats({ cars }) {
  const totalValue = cars.reduce((sum, car) => sum + (car.price || 0), 0)
  const avgPower = cars.length > 0
    ? Math.round(cars.reduce((sum, car) => sum + (car.powerBHP || 0), 0) / cars.length)
    : 0
  const fastestCar = cars.reduce((fastest, car) => {
    if (!car.zeroToHundred) return fastest
    if (!fastest || car.zeroToHundred < fastest.zeroToHundred) return car
    return fastest
  }, null)

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[var(--cv-accent)]/20 to-transparent rounded-2xl p-5 border border-[var(--cv-accent)]/30"
      >
        <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Total Value</p>
        <p className="text-2xl font-bold text-white">${totalValue.toLocaleString()}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/5 rounded-2xl p-5 border border-white/10"
      >
        <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Cars</p>
        <p className="text-2xl font-bold text-white">{cars.length}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/5 rounded-2xl p-5 border border-white/10"
      >
        <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Avg Power</p>
        <p className="text-2xl font-bold text-white">{avgPower} BHP</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/5 rounded-2xl p-5 border border-white/10"
      >
        <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Fastest</p>
        <p className="text-lg font-bold text-white truncate">
          {fastestCar ? `${fastestCar.brand} ${fastestCar.model}` : '—'}
        </p>
        {fastestCar && (
          <p className="text-xs text-[var(--cv-accent)]">{fastestCar.zeroToHundred}s 0-100</p>
        )}
      </motion.div>
    </div>
  )
}

// Dream Car Card with enhanced features
function DreamCarCard({ car, onRemove, onCompare, isCompareSelected, index }) {
  const [showActions, setShowActions] = useState(false)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ delay: index * 0.05 }}
      className="group relative bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-[var(--cv-accent)]/50 transition-all"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Rank Badge */}
      <div className="absolute top-3 left-3 z-10 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full">
        <span className="text-white font-bold">#{index + 1}</span>
      </div>

      {/* Compare Checkbox */}
      <button
        onClick={() => onCompare(car._id)}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
          isCompareSelected
            ? 'bg-[var(--cv-accent)] text-white'
            : 'bg-black/50 text-white/50 hover:bg-black/70'
        }`}
      >
        {isCompareSelected ? '✓' : '○'}
      </button>

      <Link to={`/cars/${car._id}`}>
        <div className="relative aspect-video">
          <img
            src={car.image || 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600'}
            alt={`${car.brand} ${car.model}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/cars/${car._id}`}>
          <h3 className="text-lg font-bold text-white group-hover:text-[var(--cv-accent)] transition-colors">
            {car.brand} {car.model}
          </h3>
        </Link>
        <p className="text-[var(--cv-accent)] font-bold">${car.price?.toLocaleString()}</p>

        <div className="flex gap-4 mt-3 text-sm">
          {car.powerBHP && (
            <div>
              <span className="text-gray-500">Power</span>
              <p className="text-white font-medium">{car.powerBHP} BHP</p>
            </div>
          )}
          {car.zeroToHundred && (
            <div>
              <span className="text-gray-500">0-100</span>
              <p className="text-white font-medium">{car.zeroToHundred}s</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex gap-2 mt-4"
            >
              <Link
                to={`/cars/${car._id}/3d`}
                className="flex-1 text-center py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors"
              >
                🎮 3D View
              </Link>
              <button
                onClick={() => onRemove(car._id)}
                className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors"
              >
                🗑️
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

// Share Modal Component
function ShareModal({ isOpen, onClose, shareUrl, garageName }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--cv-card)] rounded-2xl p-6 w-full max-w-md border border-white/10"
      >
        <div className="text-center mb-6">
          <span className="text-5xl mb-3 block">🔗</span>
          <h3 className="text-xl font-bold text-white">Share Your Garage</h3>
          <p className="text-gray-400 text-sm mt-1">
            Let others see your dream car collection
          </p>
        </div>

        <div className="bg-black/30 rounded-xl p-4 mb-4">
          <p className="text-sm text-gray-400 mb-2">Share Link</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={shareUrl}
              readOnly
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
            />
            <button
              onClick={handleCopy}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                copied
                  ? 'bg-green-500 text-white'
                  : 'bg-[var(--cv-accent)] hover:bg-[var(--cv-accent-2)] text-white'
              }`}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="flex gap-3">
          <a
            href={`https://twitter.com/intent/tweet?text=Check out my dream garage on CarVerse!&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2 bg-[#1DA1F2]/20 hover:bg-[#1DA1F2]/30 text-[#1DA1F2] rounded-lg text-center font-medium transition-colors"
          >
            𝕏 Twitter
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2 bg-[#4267B2]/20 hover:bg-[#4267B2]/30 text-[#4267B2] rounded-lg text-center font-medium transition-colors"
          >
            Facebook
          </a>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
        >
          Close
        </button>
      </motion.div>
    </motion.div>
  )
}

// Empty State Component
function EmptyGarage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-20"
    >
      <span className="text-8xl mb-6 block">🏎️</span>
      <h2 className="text-2xl font-bold text-white mb-2">Your Garage is Empty</h2>
      <p className="text-gray-400 mb-8 max-w-md mx-auto">
        Start building your dream car collection! Add cars to your favorites and they'll appear here.
      </p>
      <div className="flex gap-4 justify-center">
        <Link to="/cars" className="btn-primary">
          Browse Cars
        </Link>
        <Link
          to="/recommend"
          className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
        >
          🤖 Get AI Recommendations
        </Link>
      </div>
    </motion.div>
  )
}

// Main Garage Component
const Garage = () => {
  const { user } = useAuth()
  const { username } = useParams()
  const navigate = useNavigate()
  
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [compareIds, setCompareIds] = useState([])
  const [showShareModal, setShowShareModal] = useState(false)
  const [garageName, setGarageName] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [ownerName, setOwnerName] = useState('')

  // Determine if viewing own garage or someone else's
  const isOwnGarage = !username || (user && user.username === username)

  useEffect(() => {
    if (username) {
      // Viewing someone else's garage
      fetchPublicGarage(username)
    } else if (user) {
      // Viewing own garage
      fetchOwnGarage()
    } else {
      navigate('/login')
    }
  }, [user, username, navigate])

  const fetchOwnGarage = async () => {
    try {
      const res = await api.get('/favorites')
      setCars(res.data || [])
      setGarageName(`${user.username}'s Garage`)
      setOwnerName(user.username)
    } catch (error) {
      console.error('Error fetching garage:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPublicGarage = async (uname) => {
    try {
      // Try fetching public garage - if API doesn't support this yet,
      // we'll show an empty state
      const res = await api.get(`/garage/${uname}`)
      setCars(res.data?.cars || [])
      setGarageName(`${uname}'s Garage`)
      setOwnerName(uname)
    } catch (error) {
      console.error('Error fetching public garage:', error)
      setCars([])
      setOwnerName(uname)
      setGarageName(`${uname}'s Garage`)
    } finally {
      setLoading(false)
    }
  }

  const removeCar = async (carId) => {
    if (!isOwnGarage) return
    try {
      await api.delete(`/favorites/${carId}`)
      setCars(prev => prev.filter(c => c._id !== carId))
    } catch (error) {
      console.error('Error removing car:', error)
    }
  }

  const toggleCompare = (carId) => {
    setCompareIds(prev => {
      if (prev.includes(carId)) {
        return prev.filter(id => id !== carId)
      }
      if (prev.length >= 4) return prev
      return [...prev, carId]
    })
  }

  const handleCompare = () => {
    if (compareIds.length >= 2) {
      navigate(`/compare?ids=${compareIds.join(',')}`)
    }
  }

  const shareUrl = `${window.location.origin}/garage/${ownerName}`

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-10 w-64 bg-white/10 rounded-lg" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-white/10 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-video bg-white/10 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            {isEditing ? (
              <input
                type="text"
                value={garageName}
                onChange={(e) => setGarageName(e.target.value)}
                onBlur={() => setIsEditing(false)}
                autoFocus
                className="text-3xl font-bold bg-transparent border-b-2 border-[var(--cv-accent)] text-white outline-none"
              />
            ) : (
              <h1
                className="text-3xl font-bold text-white cursor-pointer hover:text-[var(--cv-accent)] transition-colors"
                onClick={() => isOwnGarage && setIsEditing(true)}
              >
                {garageName}
              </h1>
            )}
            {isOwnGarage && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-gray-500 hover:text-white"
              >
                ✏️
              </button>
            )}
          </div>
          <p className="text-gray-400 mt-1">
            {isOwnGarage ? 'Your dream car collection' : `Viewing ${ownerName}'s garage`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="bg-white/5 rounded-lg p-1 flex">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                viewMode === 'grid' ? 'bg-[var(--cv-accent)] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              ⊞ Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                viewMode === 'list' ? 'bg-[var(--cv-accent)] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              ☰ List
            </button>
          </div>

          {/* Compare Button */}
          <AnimatePresence>
            {compareIds.length >= 2 && (
              <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                onClick={handleCompare}
                className="btn-primary"
              >
                Compare {compareIds.length} Cars
              </motion.button>
            )}
          </AnimatePresence>

          {/* Share Button */}
          {isOwnGarage && cars.length > 0 && (
            <button
              onClick={() => setShowShareModal(true)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              🔗 Share
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      {cars.length > 0 && <GarageStats cars={cars} />}

      {/* Cars Grid/List */}
      {cars.length === 0 ? (
        <EmptyGarage />
      ) : (
        <motion.div
          layout
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }
        >
          <AnimatePresence>
            {cars.map((car, index) => (
              viewMode === 'grid' ? (
                <DreamCarCard
                  key={car._id}
                  car={car}
                  index={index}
                  onRemove={removeCar}
                  onCompare={toggleCompare}
                  isCompareSelected={compareIds.includes(car._id)}
                />
              ) : (
                <motion.div
                  key={car._id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex gap-4 bg-white/5 rounded-2xl p-4 border border-white/10 hover:border-[var(--cv-accent)]/50 transition-all"
                >
                  <img
                    src={car.image || 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=200'}
                    alt={`${car.brand} ${car.model}`}
                    className="w-32 h-24 object-cover rounded-xl"
                  />
                  <div className="flex-1">
                    <Link to={`/cars/${car._id}`}>
                      <h3 className="text-lg font-bold text-white hover:text-[var(--cv-accent)]">
                        {car.brand} {car.model}
                      </h3>
                    </Link>
                    <p className="text-[var(--cv-accent)] font-bold">${car.price?.toLocaleString()}</p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-400">
                      {car.powerBHP && <span>{car.powerBHP} BHP</span>}
                      {car.zeroToHundred && <span>{car.zeroToHundred}s 0-100</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => toggleCompare(car._id)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        compareIds.includes(car._id)
                          ? 'bg-[var(--cv-accent)] text-white'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {compareIds.includes(car._id) ? '✓ Selected' : 'Compare'}
                    </button>
                    {isOwnGarage && (
                      <button
                        onClick={() => removeCar(car._id)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </motion.div>
              )
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Quick Actions */}
      {isOwnGarage && cars.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Link
            to="/cars"
            className="p-6 bg-gradient-to-br from-white/5 to-transparent rounded-2xl border border-white/10 hover:border-[var(--cv-accent)]/50 transition-all text-center group"
          >
            <span className="text-4xl mb-2 block group-hover:scale-110 transition-transform">➕</span>
            <p className="text-white font-medium">Add More Cars</p>
            <p className="text-gray-500 text-sm">Browse and add to your garage</p>
          </Link>

          <Link
            to="/recommend"
            className="p-6 bg-gradient-to-br from-[var(--cv-accent)]/10 to-transparent rounded-2xl border border-[var(--cv-accent)]/20 hover:border-[var(--cv-accent)]/50 transition-all text-center group"
          >
            <span className="text-4xl mb-2 block group-hover:scale-110 transition-transform">🤖</span>
            <p className="text-white font-medium">AI Recommendations</p>
            <p className="text-gray-500 text-sm">Find your next dream car</p>
          </Link>

          <Link
            to={cars[0] ? `/cars/${cars[0]._id}/3d` : '#'}
            className="p-6 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl border border-purple-500/20 hover:border-purple-500/50 transition-all text-center group"
          >
            <span className="text-4xl mb-2 block group-hover:scale-110 transition-transform">🎮</span>
            <p className="text-white font-medium">3D Explorer</p>
            <p className="text-gray-500 text-sm">Explore your cars in 3D</p>
          </Link>
        </motion.div>
      )}

      {/* Share Modal */}
      <AnimatePresence>
        <ShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          shareUrl={shareUrl}
          garageName={garageName}
        />
      </AnimatePresence>
    </div>
  )
}

export default Garage

