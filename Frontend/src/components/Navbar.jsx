import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-[#0a0a0d] border-b border-[var(--cv-border)] sticky top-0 z-30 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-white hover:text-[var(--cv-accent)] transition-colors">
              CarVerse
            </Link>
            <div className="ml-10 hidden md:flex items-baseline space-x-4">
              <Link
                to="/"
                className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Home
              </Link>
              <Link
                to="/cars"
                className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Browse Cars
              </Link>
              <Link
                to="/compare"
                className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Compare
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <Link
                  to="/dashboard/favorites"
                  className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Favorites
                </Link>
                <span className="text-white text-sm font-medium hidden sm:block">Hello, {user.username}</span>
                <button
                  onClick={handleLogout}
                  className="bg-[var(--cv-accent)] hover:bg-[var(--cv-accent-2)] text-white px-4 py-2 rounded-md text-sm font-medium transition-all shadow-md"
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
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

