import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import CarCard from '../components/CarCard'
import QuickSpecsModal from '../components/QuickSpecsModal'
import SkeletonCard from '../components/SkeletonCard'
import axios from "axios";


const Home = () => {
  const [featuredCars, setFeaturedCars] = useState([])
  const [latestCars, setLatestCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [quickView, setQuickView] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCars()
  }, [])

  const fetchCars = async () => {
    setError('')
    setLoading(true)
    try {
      const [featuredRes, latestRes] = await Promise.all([
        api.get('/cars/featured?limit=6'),
        api.get('/cars?limit=6&sort=newest'),
      ])
      setFeaturedCars(featuredRes.data || [])
      setLatestCars(latestRes.data?.data || [])
    } catch (err) {
      setError('Could not load cars. Please try again.')
    } finally {
      setLoading(false)
    }
  }
    const handleSeed = async () => {
    try {
      await axios.post("http://localhost:5000/api/seed");
      alert("✅ Demo cars added successfully");
      fetchCars(); // refresh cars without full reload
    } catch (error) {
      console.error(error);
      alert("❌ Failed to seed demo data");
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <section className="card p-8 md:p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent opacity-60" />
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <p className="uppercase text-xs tracking-[0.2em] text-muted">Modern car discovery</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
              Find. Compare. Decide.
            </h1>
            <p className="text-muted text-lg">
              Curated performance stats, side-by-side comparisons, and smart recommendations to make your next car decision faster.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link to="/cars" className="btn-primary">
                Browse cars
              </Link>
              <Link
                to="/compare"
                className="px-4 py-2 rounded-md border border-[var(--cv-border)] text-white hover:border-white transition-colors"
              >
                Start a comparison
              </Link>
            </div>
          </div>
          <div className="md:justify-self-end">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl">
              <p className="text-sm text-muted mb-2">Instant overview</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xl font-semibold text-white">Featured picks</p>
                  <p className="text-muted text-sm">Hand-selected performance & value</p>
                </div>
                <span className="text-[var(--cv-accent)] font-bold text-lg">Live</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted">Featured</p>
            <h2 className="text-2xl font-bold text-white">Featured cars</h2>
          </div>
          <Link to="/cars" className="text-sm text-[var(--cv-accent)] hover:text-[var(--cv-accent-2)]">
            See all
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : featuredCars.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCars.map((car) => (
              <CarCard key={car._id} car={car} onQuickView={setQuickView} />
            ))}
          </div>
        ) : (
          <div className="surface p-6 rounded-lg text-center">
            <p className="text-muted mb-3">No featured cars yet.</p>
            <div className="flex justify-center gap-3">
              <Link to="/cars" className="btn-primary">
                Browse cars
              </Link>
              {import.meta.env.MODE === 'development' && (
            <button
            onClick={handleSeed}
            className="px-4 py-2 rounded-md border border-[var(--cv-border)] text-white hover:border-white transition"
            >
            Seed demo data
            </button>
            )}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted">Browse</p>
            <h2 className="text-2xl font-bold text-white">Latest arrivals</h2>
          </div>
          <Link to="/cars" className="text-sm text-[var(--cv-accent)] hover:text-[var(--cv-accent-2)]">
            Browse all
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : latestCars.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestCars.map((car) => (
              <CarCard key={car._id} car={car} onQuickView={setQuickView} />
            ))}
          </div>
        ) : (
          <p className="text-muted">No cars available. Try seeding data in development.</p>
        )}
      </section>

      {error && (
        <div className="surface p-4 rounded-md text-red-400 border border-red-500/30">
          {error}
        </div>
      )}

      <QuickSpecsModal car={quickView} onClose={() => setQuickView(null)} />
    </div>
  )
}

export default Home

