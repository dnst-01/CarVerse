import { Link } from 'react-router-dom'

const CarCard = ({ car, onQuickView, showActions = true }) => {
  return (
    <div className="card overflow-hidden hover:-translate-y-1 transition-all duration-300">
      <div className="relative h-48 bg-[#0f0f13]">
        <img
          loading="lazy"
          src={car.image || 'https://via.placeholder.com/400x300?text=Car+Image'}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-cover"
        />
        {onQuickView && (
          <button
            onClick={() => onQuickView?.(car)}
            className="absolute top-3 right-3 text-xs bg-black/70 text-white px-3 py-1 rounded-full border border-white/10 hover:bg-[var(--cv-accent)] transition-colors"
          >
            Quick specs
          </button>
        )}
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">
            {car.brand} {car.model}
          </h3>
          <span className="text-xs px-2 py-1 bg-white/10 text-white rounded-full capitalize">
            {car.fuelType || '—'}
          </span>
        </div>
        <p className="text-sm text-muted">{car.bodyType || '—'}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-[var(--cv-accent)]">
            ${car.price?.toLocaleString() || '—'}
          </span>
          <span className="text-xs text-muted">{car.powerBHP ? `${car.powerBHP} BHP` : ''}</span>
        </div>
        {car.tags?.length ? (
          <div className="flex flex-wrap gap-2">
            {car.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[11px] px-2 py-1 bg-white/5 text-muted rounded">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        {showActions && (
          <div className="flex items-center gap-3 pt-2">
            <Link
              to={`/cars/${car._id}`}
              className="btn-primary w-full text-center"
            >
              View details
            </Link>
            <Link
              to={`/compare?ids=${car._id}`}
              className="text-sm text-[var(--cv-accent)] hover:text-[var(--cv-accent-2)]"
              aria-label={`Compare ${car.brand} ${car.model}`}
            >
              Compare
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default CarCard

