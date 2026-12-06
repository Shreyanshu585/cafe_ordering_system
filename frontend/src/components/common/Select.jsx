export default function Select({ label, children, className = '', ...props }) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      <span className="mb-1 block">{label}</span>
      <select className="min-h-11 w-full rounded-xl border border-latte bg-white px-3" {...props}>{children}</select>
    </label>
  )
}
