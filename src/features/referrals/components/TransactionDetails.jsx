export function TransactionDetails({ rows }) {
  return (
    <dl className="divide-y divide-border rounded-2xl bg-[#FFFAF0] px-4 sm:px-5 dark:bg-mist">
      {rows.filter((row) => row.value).map((row) => (
        <div key={row.label} className="flex items-start justify-between gap-6 py-3 text-[15px]">
          <dt className="shrink-0 text-text-3">{row.label}</dt>
          <dd className="m-0 min-w-0 break-words text-right font-semibold text-text-1">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
