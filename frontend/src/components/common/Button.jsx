import Spinner from './Spinner'

const styles = {
  primary: 'bg-roast text-cream hover:bg-coffee',
  secondary: 'border border-latte bg-white text-roast hover:bg-beige',
  danger: 'bg-red-700 text-white hover:bg-red-800',
}

export default function Button({ variant = 'primary', loading = false, disabled, className = '', children, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`btn-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}
