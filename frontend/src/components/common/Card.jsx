export default function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-beige bg-white p-5 shadow-card ${className}`}>{children}</div>
}
