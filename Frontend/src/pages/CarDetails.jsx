import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import ReviewForm from '../components/ReviewForm'
import SkeletonCard from '../components/SkeletonCard'
import CarCard from '../components/CarCard'

const CarDetails = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const [car, setCar] = useState(null)
  const [similar, setSimilar] = useState([])
  const [reviews, setReviews] = useState([])
  const [averageRating, setAverageRating] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCarDetails()
    fetchReviews()
    if (user) {
      checkFavorite()
    }
  }, [id, user])

  const fetchCarDetails = async () => {
    try {
      const res = await api.get(`/cars/${id}`)
      setCar(res.data)
      if (res.data.tags?.length) {
        fetchSimilar(res.data.tags)
      } else if (res.data.brand) {
        fetchSimilar([res.data.brand])
      }
    } catch (error) {
      console.error('Error fetching car:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/${id}`)
      setReviews(res.data.reviews)
      setAverageRating(res.data.averageRating)
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  const fetchSimilar = async (tags = []) => {
    try {
      const res = await api.get('/cars', {
        params: { tags: tags.join(','), limit: 3 },
      })
      setSimilar(res.data.data?.filter((c) => c._id !== id) || [])
    } catch (error) {
      console.error('Error fetching similar cars:', error)
    }
  }

  const checkFavorite = async () => {
    try {
      const res = await api.get('/favorites')
      const favorites = res.data
      setIsFavorite(favorites.some((fav) => fav._id === id))
    } catch (error) {
      console.error('Error checking favorite:', error)
    }
  }

  const toggleFavorite = async () => {
    if (!user) {
      alert('Please login to add favorites')
      return
    }

    try {
      if (isFavorite) {
        await api.delete(`/favorites/${id}`)
        setIsFavorite(false)
      } else {
        await api.post(`/favorites/${id}`)
        setIsFavorite(true)
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
    }
  }

  const handleReviewAdded = () => {
    fetchReviews()
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SkeletonCard />
      </div>
    )
  }

  if (!car) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-center text-gray-500">Car not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="card overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/2 bg-black">
            <img
              src={car.image || 'https://via.placeholder.com/800x600?text=Car+Image'}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-96 object-cover"
            />
          </div>
          <div className="md:w-1/2 p-8 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-muted">Car details</p>
                <h1 className="text-3xl font-bold text-white">
                  {car.brand} {car.model}
                </h1>
                <p className="text-muted mt-1">{car.bodyType}</p>
              </div>
              {user && (
                <button
                  onClick={toggleFavorite}
                  className={`text-3xl transition-all transform hover:scale-110 ${isFavorite ? 'text-[var(--cv-accent)]' : 'text-muted'}`}
                  aria-label="Toggle favorite"
                >
                  {isFavorite ? '❤️' : '🤍'}
                </button>
              )}
            </div>
            <div className="text-4xl font-bold text-[var(--cv-accent)]">
              ${car.price.toLocaleString()}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Fuel', car.fuelType],
                ['Transmission', car.transmission],
                ['Power', car.powerBHP ? `${car.powerBHP} BHP` : null],
                ['Torque', car.torqueNm ? `${car.torqueNm} Nm` : null],
                ['Top Speed', car.topSpeed ? `${car.topSpeed} km/h` : null],
                ['0-100 km/h', car.zeroToHundred ? `${car.zeroToHundred}s` : null],
                ['Mileage', car.mileage ? `${car.mileage} km/L` : null],
              ]
                .filter(([, v]) => v)
                .map(([label, value]) => (
                  <div key={label} className="surface p-3 rounded">
                    <p className="text-xs text-muted uppercase">{label}</p>
                    <p className="text-white font-semibold">{value}</p>
                  </div>
                ))}
            </div>
            <div className="flex gap-3 flex-wrap">
              <Link
                to={`/cars/${id}/3d`}
                className="btn-primary flex items-center gap-2"
              >
                🎮 Explore in 3D
              </Link>
              <Link
                to={`/compare?ids=${id}`}
                className="px-4 py-2 rounded-md border border-[var(--cv-border)] text-white hover:border-white transition-colors"
              >
                Compare
              </Link>
              <a
                href="#reviews"
                className="px-4 py-2 rounded-md border border-[var(--cv-border)] text-white hover:border-white transition-colors"
              >
                See reviews
              </a>
            </div>
          </div>
        </div>
      </div>

      <div id="reviews" className="card p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Reviews</h2>
        <div className="mb-4">
          <div className="flex items-center">
            <span className="text-3xl font-bold text-white mr-2">
              {averageRating.toFixed(1)}
            </span>
            <div className="text-yellow-500 text-2xl">
              {'★'.repeat(Math.round(averageRating))}
              {'☆'.repeat(5 - Math.round(averageRating))}
            </div>
            <span className="ml-2 text-muted">
              ({reviews.length} reviews)
            </span>
          </div>
        </div>
        {user && <ReviewForm carId={id} onReviewAdded={handleReviewAdded} />}
        {!user && (
          <p className="text-muted text-sm mt-4">
            <Link to="/login" className="text-[var(--cv-accent)] hover:text-[var(--cv-accent-2)]">
              Login
            </Link>{' '}
            to write a review
          </p>
        )}

        <div className="space-y-4 mt-4">
          {reviews.length === 0 ? (
            <p className="text-muted text-center py-8">No reviews yet</p>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="surface p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white">
                    {review.userId?.username || 'Anonymous'}
                  </span>
                  <div className="text-yellow-500">
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-white">{review.comment}</p>
                )}
                <p className="text-sm text-muted mt-2">
                  {new Date(review.date).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-white">You may also like</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {similar.map((item) => (
              <CarCard key={item._id} car={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default CarDetails

