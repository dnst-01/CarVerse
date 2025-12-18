import { useEffect, useMemo, useState } from 'react'
import api from '../utils/api'
import CarCard from '../components/CarCard'
import Snackbar from '../components/Snackbar'
import SkeletonCard from '../components/SkeletonCard'
import QuickSpecsModal from '../components/QuickSpecsModal'

const tagOptions = ['ev', 'luxury', 'sedan', 'suv', 'performance', 'diesel', 'petrol']

const Cars = () => {
  const [cars, setCars] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ q: '', brand: '', tags: [], sort: 'newest' })
  const [snackbar, setSnackbar] = useState('')
  const [quickView, setQuickView] = useState(null)

  const tagsQuery = useMemo(() => filters.tags.join(','), [filters.tags])

  useEffect(() => {
    fetchCars()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, tagsQuery, filters.sort])

  const fetchCars = async () => {
    setLoading(true)
    try {
      const res = await api.get('/cars', {
        params: {
          page,
          q: filters.q || undefined,
          brand: filters.brand || undefined,
          tags: tagsQuery || undefined,
          sort: filters.sort,
        },
      })
      setCars(res.data.data || [])
      setTotalPages(res.data.totalPages || 1)
    } catch (error) {
      setSnackbar(error.response?.data?.message || 'Failed to load cars')
    } finally {
      setLoading(false)
    }
  }

  const toggleTag = (tag) => {
    setFilters((prev) => {
      const exists = prev.tags.includes(tag)
      const nextTags = exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag]
      return { ...prev, tags: nextTags }
    })
    setPage(1)
  }

  const handleSearch = (e) => {
    setFilters((prev) => ({ ...prev, q: e.target.value }))
    setPage(1)
  }

  const handleBrandChange = (e) => {
    setFilters((prev) => ({ ...prev, brand: e.target.value }))
    setPage(1)
  }

  const handleSortChange = (e) => {
    setFilters((prev) => ({ ...prev, sort: e.target.value }))
    setPage(1)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-muted">Browse</p>
          <h1 className="text-3xl font-bold text-white">Browse Cars</h1>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search brand, model, tags..."
            value={filters.q}
            onChange={handleSearch}
            className="surface px-4 py-2 rounded-md text-sm text-white focus:outline-none"
          />
          <select
            value={filters.sort}
            onChange={handleSortChange}
            className="surface px-3 py-2 rounded-md text-sm text-white focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="priceAsc">Price: Low → High</option>
            <option value="priceDesc">Price: High → Low</option>
          </select>
        </div>
      </div>

      <div className="surface p-4 rounded-lg grid md:grid-cols-4 gap-3 items-center">
        <div className="md:col-span-2 flex gap-2 flex-wrap">
          {tagOptions.map((tag) => {
            const active = filters.tags.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                  active
                    ? 'bg-[var(--cv-accent)] text-white border-[var(--cv-accent)]'
                    : 'border-[var(--cv-border)] text-muted hover:border-white/40'
                }`}
              >
                #{tag}
              </button>
            )
          })}
        </div>
        <div>
          <input
            type="text"
            placeholder="Brand filter"
            value={filters.brand}
            onChange={handleBrandChange}
            className="surface w-full px-3 py-2 rounded-md text-sm text-white focus:outline-none"
          />
        </div>
        <div className="text-right text-muted text-xs">
          Page {page} / {totalPages}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="surface p-8 rounded-lg text-center">
          <p className="text-muted mb-3">No cars found.</p>
          <p className="text-muted text-sm">
            Try adjusting filters or seed demo data in development.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <CarCard key={car._id} car={car} onQuickView={setQuickView} />
            ))}
          </div>
          <div className="flex justify-center items-center gap-3">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-2 rounded-md border border-[var(--cv-border)] text-white disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-muted text-sm">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-2 rounded-md border border-[var(--cv-border)] text-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}

      <QuickSpecsModal car={quickView} onClose={() => setQuickView(null)} />
      <Snackbar message={snackbar} onClose={() => setSnackbar('')} />
    </div>
  )
}

export default Cars

