import { Fragment } from 'react'

const QuickSpecsModal = ({ car, onClose }) => {
  if (!car) return null

  const specs = [
    { label: 'Body', value: car.bodyType },
    { label: 'Fuel', value: car.fuelType },
    { label: 'Power', value: car.powerBHP ? `${car.powerBHP} BHP` : null },
    { label: 'Torque', value: car.torqueNm ? `${car.torqueNm} Nm` : null },
    { label: '0-100 km/h', value: car.zeroToHundred ? `${car.zeroToHundred}s` : null },
    { label: 'Top speed', value: car.topSpeed ? `${car.topSpeed} km/h` : null },
    { label: 'Mileage', value: car.mileage ? `${car.mileage} km/L` : null },
    { label: 'Transmission', value: car.transmission },
  ].filter((s) => s.value)

  return (
    <div
      className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="card max-w-3xl w-full overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-1/2 bg-black">
            <img
              src={car.image || 'https://via.placeholder.com/600x400?text=Car'}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:w-1/2 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted uppercase tracking-wide">Quick specs</p>
                <h3 className="text-2xl font-bold text-white">
                  {car.brand} {car.model}
                </h3>
              </div>
              <button
                onClick={onClose}
                aria-label="Close quick specs"
                className="text-muted hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="text-3xl font-bold text-[var(--cv-accent)]">
              ${car.price?.toLocaleString() || '—'}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {specs.map((spec) => (
                <Fragment key={spec.label}>
                  <div className="surface p-3">
                    <p className="text-xs text-muted uppercase">{spec.label}</p>
                    <p className="text-white font-semibold">{spec.value}</p>
                  </div>
                </Fragment>
              ))}

            </div>
            {car.tags?.length ? (
              <div className="flex flex-wrap gap-2 pt-2">
                {car.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 bg-white/5 text-muted rounded">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="flex gap-3 pt-2">
              <a
                href={`/compare?ids=${car._id}`}
                className="btn-primary w-full text-center"
              >
                Compare
              </a>
              <a
                href={`/cars/${car._id}`}
                className="w-full text-center border border-[var(--cv-border)] rounded-md px-4 py-2 text-white hover:border-white transition-colors"
              >
                View details
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuickSpecsModal








