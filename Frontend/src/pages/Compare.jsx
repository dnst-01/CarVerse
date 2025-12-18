// src/pages/Compare.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../utils/api'
import CarCard from '../components/CarCard'
import Snackbar from '../components/Snackbar'
import SkeletonCard from '../components/SkeletonCard'

const Compare = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  // Common states
  const [allCars, setAllCars] = useState([])
  const [loading, setLoading] = useState(false)
  const [snackbar, setSnackbar] = useState('')

  // Multi-select compare states (ids array)
  const queryIds = useMemo(
    () => searchParams.get('ids')?.split(',').filter(Boolean) || [],
    [searchParams]
  )
  const [selectedIds, setSelectedIds] = useState([]) // for multi compare
  const [comparison, setComparison] = useState(null) // result shape: { cars: [], comparison: [] }

  // Two-car compare states (carA / carB)
  const carAId = searchParams.get('carA')
  const carBId = searchParams.get('carB')
  const [carA, setCarA] = useState(null)
  const [carB, setCarB] = useState(null)
  const [selecting, setSelecting] = useState(null)

  // Initialize selectedIds from ?ids param
  useEffect(() => {
    setSelectedIds(queryIds.slice(0, 4))
  }, [queryIds])

  // Load options for selection (shared between modes)
  useEffect(() => {
    fetchOptions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // When selectedIds change, run compare (multi)
  useEffect(() => {
    if (selectedIds.length >= 2) {
      runCompare(selectedIds)
      setSearchParams({ ids: selectedIds.join(',') })
    } else {
      setComparison(null)
      // Keep URL in sync if no ids
      if (selectedIds.length === 0) setSearchParams({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds])

  // When carA/carB query params change, fetch those cars (two-car mode)
  useEffect(() => {
    if (carAId && carBId) {
      fetchCompareCars()
    } else if (carAId) {
      fetchCarA()
    } else {
      setCarA(null)
      setCarB(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carAId, carBId])

  // Fetch all cars (for selection lists)
  const fetchOptions = async () => {
    try {
      const res = await api.get('/cars', { params: { limit: 50 } })
      // handle API shape: either res.data.data or res.data.cars or res.data
      const payload = res.data?.data || res.data?.cars || res.data
      setAllCars(Array.isArray(payload) ? payload : [])
    } catch (err) {
      console.error(err)
      setSnackbar('Could not load cars for comparison.')
    }
  }

  // Multi-compare API call
  const runCompare = async (ids) => {
    setLoading(true)
    try {
      // expecting /cars/compare POST { ids: [...] } => { cars: [...], comparison: [...] }
      const res = await api.post('/cars/compare', { ids })
      setComparison(res.data)
    } catch (err) {
      console.error(err)
      setSnackbar(err.response?.data?.message || 'Comparison failed')
      setComparison(null)
    } finally {
      setLoading(false)
    }
  }

  // Two-car mode: fetch both cars via a compare endpoint or individual endpoints (fallback)
  const fetchCompareCars = async () => {
    setLoading(true)
    try {
      // try an endpoint that returns both cars nicely
      const res = await api.get(`/cars/compare?carA=${carAId}&carB=${carBId}`)
      // support both shapes: { data: [carA, carB] } or res.data = [carA,carB]
      const payload = res.data?.data || res.data
      if (Array.isArray(payload) && payload.length >= 1) {
        setCarA(payload[0] || null)
        setCarB(payload[1] || null)
      } else {
        // fallback: fetch individually
        await fetchCarA()
        await fetchCarB()
      }
    } catch (err) {
      console.error(err)
      // fallback to individual requests
      await fetchCarA()
      await fetchCarB()
    } finally {
      setLoading(false)
    }
  }

  const fetchCarA = async () => {
    if (!carAId) return
    setLoading(true)
    try {
      const res = await api.get(`/cars/${carAId}`)
      setCarA(res.data?.data || res.data)
    } catch (err) {
      console.error(err)
      setSnackbar('Failed to load Car A')
      setCarA(null)
    } finally {
      setLoading(false)
    }
  }

  const fetchCarB = async () => {
    if (!carBId) return
    setLoading(true)
    try {
      const res = await api.get(`/cars/${carBId}`)
      setCarB(res.data?.data || res.data)
    } catch (err) {
      console.error(err)
      setSnackbar('Failed to load Car B')
      setCarB(null)
    } finally {
      setLoading(false)
    }
  }

  // selection toggle for multi-select mode
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 4) {
        setSnackbar('You can compare up to 4 cars.')
        return prev
      }
      return [...prev, id]
    })
  }

  // share urls
  const shareUrlMulti = `${window.location.origin}/compare?ids=${selectedIds.join(',')}`
  const shareUrlTwo = `${window.location.origin}/compare?carA=${carAId || ''}${carBId ? `&carB=${carBId}` : ''}`

  // Two-car selection navigation (simple)
  const selectCar = (carId, position) => {
    if (position === 'A') {
      setSearchParams({ carA: carId, ...(carBId ? { carB: carBId } : {}) })
    } else {
      setSearchParams({ ...(carAId ? { carA: carAId } : {}), carB: carId })
    }
    setSelecting(null)
  }

  // comparisonFields for two-car layout (keeps what you had)
  const comparisonFields = [
    { label: 'Brand', key: 'brand' },
    { label: 'Model', key: 'model' },
    { label: 'Price', key: 'price', format: (v) => (v ? `$${Number(v).toLocaleString()}` : '—') },
    { label: 'Fuel Type', key: 'fuelType', format: (v) => (v ? String(v).toUpperCase() : '—') },
    { label: 'Body Type', key: 'bodyType' },
    { label: 'Transmission', key: 'transmission' },
    { label: 'Power (BHP)', key: 'powerBHP' },
    { label: 'Torque (Nm)', key: 'torqueNm' },
    { label: 'Top Speed (km/h)', key: 'topSpeed' },
    { label: '0-100 km/h (s)', key: 'zeroToHundred' },
    { label: 'Mileage (km/L)', key: 'mileage' }
  ]

  const isTwoCarMode = Boolean(carAId || carBId)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-muted">Compare</p>
          <h1 className="text-3xl font-bold text-white">Compare Cars</h1>
          <p className="text-muted text-sm">Select up to 4 cars and we’ll align the specs for you.</p>
        </div>
        <div className="flex gap-2 items-center">
          {isTwoCarMode ? (
            <button
              onClick={() => navigator.clipboard?.writeText(shareUrlTwo)}
              className="px-3 py-2 rounded-md border border-[var(--cv-border)] text-white hover:border-white transition-colors"
            >
              Share comparison
            </button>
          ) : (
            <button
              onClick={() => navigator.clipboard?.writeText(shareUrlMulti)}
              className="px-3 py-2 rounded-md border border-[var(--cv-border)] text-white hover:border-white transition-colors"
            >
              Share comparison
            </button>
          )}
          <Link to="/cars" className="btn-primary">Browse cars</Link>
        </div>
      </div>

      {/* Two-car mode UI */}
      {isTwoCarMode ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Car A */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Car A</h2>
                <button
                  onClick={() => setSelecting('A')}
                  className="text-sm text-indigo-600 hover:text-indigo-700 hover:underline font-medium"
                >
                  Change
                </button>
              </div>
              {carA ? (
                <>
                  <img
                    src={carA.image || 'https://via.placeholder.com/400x300'}
                    alt={`${carA.brand} ${carA.model}`}
                    className="w-full h-48 object-cover rounded mb-4"
                  />
                  <h3 className="text-lg font-bold">{carA.brand} {carA.model}</h3>
                </>
              ) : (
                <button
                  onClick={() => setSelecting('A')}
                  className="w-full border-2 border-dashed border-gray-300 p-8 rounded text-gray-500 hover:border-indigo-500 transition-colors"
                >
                  Select Car A
                </button>
              )}
            </div>

            {/* Car B */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Car B</h2>
                <button
                  onClick={() => setSelecting('B')}
                  className="text-sm text-indigo-600 hover:text-indigo-700 hover:underline font-medium"
                >
                  Change
                </button>
              </div>
              {carB ? (
                <>
                  <img
                    src={carB.image || 'https://via.placeholder.com/400x300'}
                    alt={`${carB.brand} ${carB.model}`}
                    className="w-full h-48 object-cover rounded mb-4"
                  />
                  <h3 className="text-lg font-bold">{carB.brand} {carB.model}</h3>
                </>
              ) : (
                <button
                  onClick={() => setSelecting('B')}
                  className="w-full border-2 border-dashed border-gray-300 p-8 rounded text-gray-500 hover:border-indigo-500 transition-colors"
                >
                  Select Car B
                </button>
              )}
            </div>
          </div>

          {/* Selecting modal/list */}
          {selecting && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">Select Car {selecting}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allCars.map((car) => (
                  <div
                    key={car._id}
                    onClick={() => selectCar(car._id, selecting)}
                    className="cursor-pointer"
                  >
                    <CarCard car={car} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comparison table for two cars */}
          {carA && carB && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specification</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{carA.brand} {carA.model}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{carB.brand} {carB.model}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {comparisonFields.map((field) => (
                    <tr key={field.key}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{field.label}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {field.format ? field.format(carA[field.key]) : (carA[field.key] ?? '—')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {field.format ? field.format(carB[field.key]) : (carB[field.key] ?? '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </>
      ) : (
        // Multi-select compare mode
        <>
          <div className="surface p-4 rounded-lg">
            <p className="text-sm text-muted mb-3">Select up to 4 cars</p>

            {allCars.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, idx) => <SkeletonCard key={idx} />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allCars.map((car) => {
                  const active = selectedIds.includes(car._id)
                  return (
                    <button
                      key={car._id}
                      onClick={() => toggleSelect(car._id)}
                      className={`text-left ${active ? 'ring-2 ring-[var(--cv-accent)]' : ''}`}
                    >
                      <CarCard car={car} showActions={false} />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {selectedIds.length < 2 && (
            <div className="surface p-4 rounded-md text-muted">Select at least two cars to generate a comparison.</div>
          )}

          {loading && selectedIds.length >= 2 && (
            <div className="surface p-4 rounded-md text-muted">Generating comparison...</div>
          )}

          {comparison && !loading && (
            <div className="card overflow-hidden">
              <div className="overflow-auto">
                <table className="min-w-full">
                  <thead className="bg-black/40">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs uppercase text-muted">Spec</th>
                      {comparison.cars.map((car) => (
                        <th key={car._id} className="px-4 py-3 text-left text-xs uppercase text-muted">{car.brand} {car.model}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--cv-border)]">
                    {comparison.comparison.map((row) => (
                      <tr key={row.key} className={row.differs ? 'bg-[rgba(229,9,20,0.06)]' : ''}>
                        <td className="px-4 py-3 text-sm text-white font-medium">{row.label}</td>
                        {row.values.map((val) => (
                          <td key={val.carId} className={`px-4 py-3 text-sm ${row.differs ? 'text-[var(--cv-accent)]' : 'text-white'}`}>
                            {typeof val.value === 'number' ? val.value : (val.value ?? '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <Snackbar message={snackbar} onClose={() => setSnackbar('')} />
    </div>
  )
}

export default Compare
