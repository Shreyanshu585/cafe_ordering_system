export default function Table({ head, children, empty }) {
  if (empty) return <p className="rounded-2xl bg-white p-8 text-center text-coffee ring-1 ring-beige">{empty}</p>
  return (
    <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-beige">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-beige/60"><tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-beige [&_td]:px-4 [&_td]:py-3">{children}</tbody>
      </table>
    </div>
  )
}
