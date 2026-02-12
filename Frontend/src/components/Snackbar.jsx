const Snackbar = ({ message, onClose }) => {
  if (!message) return null
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <div className="surface px-4 py-3 shadow-lg text-white flex items-center gap-3">
        <span className="text-sm">{message}</span>
        <button
          onClick={onClose}
          className="text-muted hover:text-white text-sm"
          aria-label="Close notification"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default Snackbar









