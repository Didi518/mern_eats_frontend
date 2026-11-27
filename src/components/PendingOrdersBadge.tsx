type Props = {
  count: number
  className?: string
}

const PendingOrdersBadge = ({ count, className = '' }: Props) => {
  if (count <= 0) return null

  return (
    <span
      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white ${className}`}
    >
      <span aria-hidden="true">{count > 99 ? '99+' : count}</span>
      <span className="sr-only">
        {count} commande(s) en attente de prise en charge
      </span>
    </span>
  )
}

export default PendingOrdersBadge
