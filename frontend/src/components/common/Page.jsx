export default function Page({ title, actions, children }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{title}</h1>
        {actions}
      </div>
      {children}
    </div>
  )
}
