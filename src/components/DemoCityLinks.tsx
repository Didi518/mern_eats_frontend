const DEMO_CITIES = [
  'Los Santos',
  'Vice City',
  'Liberty City',
  'San Fierro',
  'Las Venturas',
] as const

type Props = {
  onSelect: (city: string) => void
}

const DemoCityLinks = ({ onSelect }: Props) => {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="text-sm text-gray-500 font-medium">
        Explorez les villes de notre univers GTA
      </span>

      <div className="flex flex-wrap justify-center gap-2">
        {DEMO_CITIES.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => onSelect(city)}
            className="rounded-full border border-orange-200
              bg-orange-50 px-4 py-2 text-sm font-medium
              text-orange-600 transition-colors
              hover:bg-orange-500 hover:text-white
              focus-visible:outline-orange-500"
          >
            {city}
          </button>
        ))}
      </div>
    </div>
  )
}

export default DemoCityLinks
