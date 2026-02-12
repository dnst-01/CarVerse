import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Cars from './pages/Cars'
import CarDetails from './pages/CarDetails'
import Compare from './pages/Compare'
import Login from './pages/Login'
import Register from './pages/Register'
import Favorites from './pages/Favorites'
import Reviews from './pages/Reviews'
import NotFound from './pages/NotFound'
// 🔥 WOW Features
import CarExplorer3D from './pages/CarExplorer3D'
import AIRecommend from './pages/AIRecommend'
import Garage from './pages/Garage'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-[var(--cv-bg)]">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cars" element={<Cars />} />
            <Route path="/cars/:id" element={<CarDetails />} />
            <Route path="/cars/:id/3d" element={<CarExplorer3D />} />
            <Route path="/3d-explorer" element={<CarExplorer3D />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/recommend" element={<AIRecommend />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard/favorites" element={<Favorites />} />
            <Route path="/dashboard/reviews" element={<Reviews />} />
            <Route path="/garage" element={<Garage />} />
            <Route path="/garage/:username" element={<Garage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

