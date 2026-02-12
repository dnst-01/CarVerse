import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showFeatures, setShowFeatures] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  const NavLink = ({ to, children, highlight }) => (
    <Link
      to={to}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
        isActive(to)
          ? 'text-[var(--cv-accent)] bg-[var(--cv-accent)]/10'
          : highlight
          ? 'text-[var(--cv-accent)] hover:text-white hover:bg-[var(--cv-accent)]/20'
          : 'text-gray-200 hover:text-white hover:bg-white/5'
      }`}
    >
      {children}
    </Link>
  )

  return (
    <nav className="bg-[#0a0a0d]/95 border-b border-[var(--cv-border)] sticky top-0 z-40 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Main Nav */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <span className="text-2xl">🏎️</span>
              <span className="text-2xl font-bold text-white group-hover:text-[var(--cv-accent)] transition-colors">
                CarVerse
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="ml-10 hidden md:flex items-center space-x-1">
              <NavLink to="/">Home</NavLink>
              <NavLink to="/cars">Browse</NavLink>
              <NavLink to="/compare">Compare</NavLink>

              {/* Features Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowFeatures(!showFeatures)}
                  onBlur={() => setTimeout(() => setShowFeatures(false), 150)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-1 ${
                    showFeatures 
                      ? 'text-[var(--cv-accent)] bg-[var(--cv-accent)]/10' 
                      : 'text-gray-200 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>✨ Features</span>
                  <svg 
                    className={`w-4 h-4 transition-transform ${showFeatures ? 'rotate-180' : ''}`} 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {showFeatures && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-[#0f0f14] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-2">
                      <Link
                        to="/recommend"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                        onClick={() => setShowFeatures(false)}
                      >
                        <span className="text-2xl group-hover:scale-110 transition-transform">🤖</span>
                        <div>
                          <p className="text-white font-medium">AI Car Finder</p>
                          <p className="text-gray-500 text-xs">Get personalized recommendations</p>
                        </div>
                      </Link>

                      <Link
                        to="/3d-explorer"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                        onClick={() => setShowFeatures(false)}
                      >
                        <span className="text-2xl group-hover:scale-110 transition-transform">🎮</span>
                        <div>
                          <p className="text-white font-medium">3D Explorer</p>
                          <p className="text-gray-500 text-xs">Interactive car anatomy</p>
                        </div>
                      </Link>

                      {user && (
                        <Link
                          to="/garage"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                          onClick={() => setShowFeatures(false)}
                        >
                          <span className="text-2xl group-hover:scale-110 transition-transform">🏠</span>
                          <div>
                            <p className="text-white font-medium">My Garage</p>
                            <p className="text-gray-500 text-xs">Your dream car collection</p>
                          </div>
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-white/10 p-3 bg-gradient-to-r from-[var(--cv-accent)]/10 to-transparent">
                      <p className="text-xs text-gray-400">
                        🔥 NEW: Explore cars in stunning 3D with learning mode!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Side - Auth */}
          <div className="flex items-center space-x-3">
            {/* Quick AI Button */}
            <Link
              to="/recommend"
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-300 text-sm font-medium hover:border-purple-500/50 transition-all"
            >
              <span>🤖</span>
              <span>AI Match</span>
            </Link>

            {user ? (
              <>
                <Link
                  to="/garage"
                  className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors hidden md:block"
                >
                  🏠 Garage
                </Link>
                <div className="h-8 w-px bg-white/10 hidden md:block" />
                <span className="text-white text-sm font-medium hidden sm:block">
                  👋 {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-[var(--cv-accent)] hover:bg-[var(--cv-accent-2)] text-white px-4 py-2 rounded-md text-sm font-medium transition-all shadow-md hover:shadow-[var(--cv-accent)]/30"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white hover:bg-gray-100 text-black px-4 py-2 rounded-md text-sm font-medium transition-all shadow-md"
                >
                  Sign Up
                </Link>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-400 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 py-4 space-y-2">
            <Link to="/" className="block px-3 py-2 text-gray-200 hover:text-white" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link to="/cars" className="block px-3 py-2 text-gray-200 hover:text-white" onClick={() => setMobileMenuOpen(false)}>Browse Cars</Link>
            <Link to="/compare" className="block px-3 py-2 text-gray-200 hover:text-white" onClick={() => setMobileMenuOpen(false)}>Compare</Link>
            <Link to="/recommend" className="block px-3 py-2 text-purple-400 hover:text-purple-300" onClick={() => setMobileMenuOpen(false)}>🤖 AI Car Finder</Link>
            <Link to="/3d-explorer" className="block px-3 py-2 text-gray-200 hover:text-white" onClick={() => setMobileMenuOpen(false)}>🎮 3D Explorer</Link>
            {user && <Link to="/garage" className="block px-3 py-2 text-gray-200 hover:text-white" onClick={() => setMobileMenuOpen(false)}>🏠 My Garage</Link>}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar

