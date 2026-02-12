import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../utils/api'
import CarCard from '../components/CarCard'

// Question configurations
const QUESTIONS = [
  {
    id: 'budget',
    title: 'What\'s your budget?',
    subtitle: 'Select your comfortable price range',
    icon: '💰',
    type: 'single',
    options: [
      { value: 'economy', label: 'Budget Friendly', sublabel: 'Under $30,000', icon: '🏷️', range: [0, 30000] },
      { value: 'mid', label: 'Mid-Range', sublabel: '$30,000 - $60,000', icon: '⚖️', range: [30000, 60000] },
      { value: 'premium', label: 'Premium', sublabel: '$60,000 - $100,000', icon: '✨', range: [60000, 100000] },
      { value: 'luxury', label: 'Luxury', sublabel: '$100,000+', icon: '👑', range: [100000, Infinity] }
    ]
  },
  {
    id: 'usage',
    title: 'How will you use the car?',
    subtitle: 'Select your primary driving scenario',
    icon: '🛣️',
    type: 'multi',
    maxSelect: 2,
    options: [
      { value: 'city', label: 'City Driving', sublabel: 'Traffic, parking, errands', icon: '🏙️' },
      { value: 'highway', label: 'Highway Cruiser', sublabel: 'Long distances, comfort', icon: '🛤️' },
      { value: 'track', label: 'Track/Performance', sublabel: 'Speed, handling, thrills', icon: '🏎️' },
      { value: 'offroad', label: 'Off-Road/Adventure', sublabel: 'Trails, rough terrain', icon: '⛰️' },
      { value: 'family', label: 'Family & Practicality', sublabel: 'Space, safety, comfort', icon: '👨‍👩‍👧‍👦' }
    ]
  },
  {
    id: 'priority',
    title: 'What matters most to you?',
    subtitle: 'Rank your top priorities',
    icon: '🎯',
    type: 'multi',
    maxSelect: 3,
    options: [
      { value: 'performance', label: 'Raw Performance', sublabel: 'Power, speed, acceleration', icon: '⚡' },
      { value: 'efficiency', label: 'Fuel Efficiency', sublabel: 'MPG, running costs', icon: '⛽' },
      { value: 'comfort', label: 'Comfort & Luxury', sublabel: 'Ride quality, features', icon: '🛋️' },
      { value: 'reliability', label: 'Reliability', sublabel: 'Dependable, low maintenance', icon: '🔧' },
      { value: 'tech', label: 'Technology', sublabel: 'Infotainment, safety tech', icon: '📱' },
      { value: 'style', label: 'Style & Design', sublabel: 'Head-turning looks', icon: '🎨' }
    ]
  },
  {
    id: 'transmission',
    title: 'Transmission preference?',
    subtitle: 'How do you like to drive?',
    icon: '⚙️',
    type: 'single',
    options: [
      { value: 'automatic', label: 'Automatic', sublabel: 'Smooth, effortless driving', icon: '🅰️' },
      { value: 'manual', label: 'Manual', sublabel: 'Full control, engagement', icon: 'Ⓜ️' },
      { value: 'any', label: 'No Preference', sublabel: 'Open to both options', icon: '🔄' }
    ]
  },
  {
    id: 'bodyType',
    title: 'Preferred body style?',
    subtitle: 'Select your ideal car shape',
    icon: '🚗',
    type: 'multi',
    maxSelect: 2,
    options: [
      { value: 'sedan', label: 'Sedan', sublabel: 'Classic 4-door elegance', icon: '🚗' },
      { value: 'suv', label: 'SUV/Crossover', sublabel: 'Space and versatility', icon: '🚙' },
      { value: 'coupe', label: 'Coupe', sublabel: 'Sporty 2-door style', icon: '🏎️' },
      { value: 'hatchback', label: 'Hatchback', sublabel: 'Compact practicality', icon: '🚘' },
      { value: 'sports', label: 'Sports Car', sublabel: 'Pure driving thrill', icon: '🏁' },
      { value: 'any', label: 'Any Style', sublabel: 'Open to suggestions', icon: '✅' }
    ]
  }
]

// AI Logic to score and match cars
const scoreCarMatch = (car, preferences) => {
  let score = 0
  let reasons = []

  // Budget scoring
  const budget = QUESTIONS[0].options.find(o => o.value === preferences.budget)
  if (budget && car.price) {
    if (car.price >= budget.range[0] && car.price < budget.range[1]) {
      score += 30
      reasons.push({ icon: '💰', text: 'Within your budget range' })
    } else if (car.price < budget.range[1] * 1.1) {
      score += 15
      reasons.push({ icon: '💰', text: 'Slightly above budget but worth considering' })
    }
  }

  // Usage scoring
  if (preferences.usage?.includes('city')) {
    if (car.mileage && car.mileage > 10) {
      score += 15
      reasons.push({ icon: '🏙️', text: 'Great fuel economy for city driving' })
    }
  }
  if (preferences.usage?.includes('highway')) {
    if (car.topSpeed && car.topSpeed > 200) {
      score += 15
      reasons.push({ icon: '🛤️', text: 'Excellent highway cruiser' })
    }
  }
  if (preferences.usage?.includes('track')) {
    if (car.zeroToHundred && car.zeroToHundred < 5) {
      score += 20
      reasons.push({ icon: '🏎️', text: 'Track-ready performance' })
    } else if (car.powerBHP && car.powerBHP > 300) {
      score += 15
      reasons.push({ icon: '⚡', text: 'Powerful engine for spirited driving' })
    }
  }
  if (preferences.usage?.includes('family')) {
    if (car.bodyType?.toLowerCase().includes('suv') || car.bodyType?.toLowerCase().includes('sedan')) {
      score += 15
      reasons.push({ icon: '👨‍👩‍👧‍👦', text: 'Family-friendly body style' })
    }
  }

  // Priority scoring
  if (preferences.priority?.includes('performance')) {
    if (car.powerBHP && car.powerBHP > 250) {
      score += 15
      reasons.push({ icon: '⚡', text: `${car.powerBHP} BHP delivers serious performance` })
    }
    if (car.zeroToHundred && car.zeroToHundred < 6) {
      score += 10
      reasons.push({ icon: '🚀', text: `0-100 in ${car.zeroToHundred}s - lightning quick` })
    }
  }
  if (preferences.priority?.includes('efficiency')) {
    if (car.mileage && car.mileage > 12) {
      score += 15
      reasons.push({ icon: '⛽', text: `${car.mileage} km/L - excellent efficiency` })
    }
    if (car.fuelType?.toLowerCase().includes('hybrid') || car.fuelType?.toLowerCase().includes('electric')) {
      score += 10
      reasons.push({ icon: '🌱', text: 'Eco-friendly powertrain' })
    }
  }
  if (preferences.priority?.includes('comfort')) {
    if (car.price && car.price > 50000) {
      score += 10
      reasons.push({ icon: '🛋️', text: 'Premium comfort features expected' })
    }
  }

  // Transmission matching
  if (preferences.transmission && preferences.transmission !== 'any') {
    if (car.transmission?.toLowerCase().includes(preferences.transmission)) {
      score += 10
      reasons.push({ icon: '⚙️', text: `${car.transmission} transmission as preferred` })
    }
  }

  // Body type matching
  if (preferences.bodyType && !preferences.bodyType.includes('any')) {
    const carBody = car.bodyType?.toLowerCase() || ''
    const matched = preferences.bodyType.some(bt => carBody.includes(bt.toLowerCase()))
    if (matched) {
      score += 15
      reasons.push({ icon: '🚗', text: `${car.bodyType} matches your preference` })
    }
  }

  // Bonus for featured cars
  if (car.isFeatured) {
    score += 5
    reasons.push({ icon: '⭐', text: 'Editor\'s choice' })
  }

  return { score, reasons: reasons.slice(0, 4) }
}

// Question Card Component
function QuestionCard({ question, value, onChange, isActive }) {
  const isMulti = question.type === 'multi'
  const selected = isMulti ? (value || []) : value

  const handleSelect = (optValue) => {
    if (isMulti) {
      const current = value || []
      if (current.includes(optValue)) {
        onChange(current.filter(v => v !== optValue))
      } else if (current.length < (question.maxSelect || 99)) {
        onChange([...current, optValue])
      }
    } else {
      onChange(optValue)
    }
  }

  const isSelected = (optValue) => {
    if (isMulti) return (value || []).includes(optValue)
    return value === optValue
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      className="max-w-4xl mx-auto"
    >
      <div className="text-center mb-8">
        <span className="text-6xl mb-4 block">{question.icon}</span>
        <h2 className="text-3xl font-bold text-white mb-2">{question.title}</h2>
        <p className="text-gray-400">{question.subtitle}</p>
        {isMulti && (
          <p className="text-sm text-[var(--cv-accent)] mt-2">
            Select up to {question.maxSelect} options
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {question.options.map((option) => (
          <motion.button
            key={option.value}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect(option.value)}
            className={`relative p-6 rounded-2xl text-left transition-all overflow-hidden group ${
              isSelected(option.value)
                ? 'bg-gradient-to-br from-[var(--cv-accent)] to-[var(--cv-accent-2)] shadow-xl shadow-[var(--cv-accent)]/30'
                : 'bg-white/5 hover:bg-white/10 border border-white/10'
            }`}
          >
            {isSelected(option.value) && (
              <motion.div
                layoutId={`check-${question.id}`}
                className="absolute top-3 right-3 w-6 h-6 bg-white rounded-full flex items-center justify-center"
              >
                <span className="text-[var(--cv-accent)] text-sm">✓</span>
              </motion.div>
            )}
            <span className="text-3xl mb-3 block">{option.icon}</span>
            <h3 className="font-bold text-white text-lg">{option.label}</h3>
            <p className={`text-sm mt-1 ${isSelected(option.value) ? 'text-white/80' : 'text-gray-400'}`}>
              {option.sublabel}
            </p>
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}

// Results Card Component
function ResultCard({ car, rank, matchData }) {
  const medals = ['🥇', '🥈', '🥉']

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.1 }}
      className="bg-gradient-to-br from-white/5 to-white/[0.02] rounded-2xl overflow-hidden border border-white/10 hover:border-[var(--cv-accent)]/50 transition-all group"
    >
      <div className="relative">
        <img
          src={car.image || 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600'}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2">
          <span className="text-xl">{medals[rank] || `#${rank + 1}`}</span>
          <span className="text-white font-bold">{matchData.score}% Match</span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-xl font-bold text-white">{car.brand} {car.model}</h3>
            <p className="text-[var(--cv-accent)] font-bold text-lg">${car.price?.toLocaleString()}</p>
          </div>
          {car.zeroToHundred && (
            <div className="text-right">
              <p className="text-xs text-gray-500">0-100 km/h</p>
              <p className="text-white font-bold">{car.zeroToHundred}s</p>
            </div>
          )}
        </div>

        <div className="space-y-2 mb-4">
          {matchData.reasons.map((reason, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span>{reason.icon}</span>
              <span className="text-gray-300">{reason.text}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Link
            to={`/cars/${car._id}`}
            className="flex-1 bg-[var(--cv-accent)] hover:bg-[var(--cv-accent-2)] text-white text-center py-2 rounded-lg font-medium transition-colors"
          >
            View Details
          </Link>
          <Link
            to={`/cars/${car._id}/3d`}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
          >
            3D View
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

// Main AI Recommend Component
const AIRecommend = () => {
  const [step, setStep] = useState(0)
  const [preferences, setPreferences] = useState({})
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(false)
  const [allCars, setAllCars] = useState([])

  useEffect(() => {
    fetchCars()
  }, [])

  const fetchCars = async () => {
    try {
      const res = await api.get('/cars', { params: { limit: 100 } })
      const cars = res.data?.data || res.data?.cars || res.data || []
      setAllCars(Array.isArray(cars) ? cars : [])
    } catch (error) {
      console.error('Error fetching cars:', error)
    }
  }

  const currentQuestion = QUESTIONS[step]
  const isLastQuestion = step === QUESTIONS.length - 1
  const isComplete = step >= QUESTIONS.length

  const handleAnswer = (value) => {
    setPreferences(prev => ({
      ...prev,
      [currentQuestion.id]: value
    }))
  }

  const canProceed = () => {
    const value = preferences[currentQuestion?.id]
    if (!currentQuestion) return false
    if (currentQuestion.type === 'multi') {
      return value && value.length > 0
    }
    return !!value
  }

  const handleNext = () => {
    if (isLastQuestion) {
      generateRecommendations()
    } else {
      setStep(prev => prev + 1)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1)
    }
  }

  const generateRecommendations = () => {
    setLoading(true)
    setStep(QUESTIONS.length) // Move to results

    setTimeout(() => {
      // Score all cars
      const scored = allCars
        .map(car => {
          const matchData = scoreCarMatch(car, preferences)
          return { car, matchData }
        })
        .filter(item => item.matchData.score > 20)
        .sort((a, b) => b.matchData.score - a.matchData.score)
        .slice(0, 6)

      // Normalize scores to 0-100
      const maxScore = scored[0]?.matchData.score || 100
      scored.forEach(item => {
        item.matchData.score = Math.round((item.matchData.score / maxScore) * 100)
      })

      setRecommendations(scored)
      setLoading(false)
    }, 1500) // Simulated AI thinking time
  }

  const resetQuiz = () => {
    setStep(0)
    setPreferences({})
    setRecommendations([])
  }

  // Progress bar
  const progress = (step / QUESTIONS.length) * 100

  return (
    <div className="min-h-screen bg-[var(--cv-bg)]">
      {/* Hero Section */}
      {step === 0 && Object.keys(preferences).length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative py-20 px-4"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--cv-accent)]/20 via-transparent to-transparent" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="text-8xl mb-6 block"
            >
              🤖
            </motion.span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              AI Car <span className="text-[var(--cv-accent)]">Matchmaker</span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Answer a few questions and our AI will find your perfect car match. 
              No more endless browsing—get personalized recommendations in seconds.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setStep(0)}
              className="btn-primary text-lg px-8 py-4"
            >
              Start Finding Your Match →
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Progress Bar */}
      {!isComplete && step < QUESTIONS.length && (
        <div className="sticky top-16 z-20 bg-black/50 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">
                Question {step + 1} of {QUESTIONS.length}
              </span>
              <button
                onClick={resetQuiz}
                className="text-sm text-gray-400 hover:text-white"
              >
                Start over
              </button>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[var(--cv-accent)] to-[var(--cv-accent-2)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Question Section */}
      {!isComplete && currentQuestion && (
        <div className="py-12 px-4">
          <AnimatePresence mode="wait">
            <QuestionCard
              key={currentQuestion.id}
              question={currentQuestion}
              value={preferences[currentQuestion.id]}
              onChange={handleAnswer}
              isActive={true}
            />
          </AnimatePresence>

          {/* Navigation */}
          <div className="max-w-4xl mx-auto mt-8 flex items-center justify-between">
            <button
              onClick={handleBack}
              disabled={step === 0}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                step === 0
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              ← Back
            </button>

            <motion.button
              whileHover={canProceed() ? { scale: 1.05 } : {}}
              whileTap={canProceed() ? { scale: 0.95 } : {}}
              onClick={handleNext}
              disabled={!canProceed()}
              className={`px-8 py-3 rounded-xl font-medium transition-all ${
                canProceed()
                  ? 'btn-primary'
                  : 'bg-white/10 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isLastQuestion ? '🔮 Find My Cars' : 'Next →'}
            </motion.button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-20 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="text-6xl mb-4 inline-block"
          >
            🔮
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">AI is thinking...</h2>
          <p className="text-gray-400">Analyzing your preferences against our car database</p>
        </motion.div>
      )}

      {/* Results */}
      {isComplete && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-12 px-4"
        >
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <span className="text-6xl mb-4 block">🎉</span>
              <h2 className="text-3xl font-bold text-white mb-2">Your Perfect Matches</h2>
              <p className="text-gray-400">
                Based on your preferences, here are our top recommendations
              </p>
            </div>

            {recommendations.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {recommendations.map((item, index) => (
                    <ResultCard
                      key={item.car._id}
                      car={item.car}
                      rank={index}
                      matchData={item.matchData}
                    />
                  ))}
                </div>

                <div className="text-center">
                  <button
                    onClick={resetQuiz}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all"
                  >
                    🔄 Try Different Preferences
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🤔</span>
                <h3 className="text-xl font-bold text-white mb-2">No exact matches found</h3>
                <p className="text-gray-400 mb-6">Try adjusting your preferences or browse all cars</p>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={resetQuiz}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium"
                  >
                    Try Again
                  </button>
                  <Link to="/cars" className="btn-primary">
                    Browse All Cars
                  </Link>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default AIRecommend


