import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { useSearchRestaurants } from '@/api/restaurantApi'
import SearchResultInfo from '@/components/SearchResultInfo'
import SearchResultCard from '@/components/SearchResultCard'
import SearchBar, { SearchForm } from '@/components/SearchBar'
import PaginationSelector from '@/components/PaginationSelector'
import CuisineFilter from '@/components/CuisineFilter'
import DemoCityLinks from '@/components/DemoCityLinks'
import SortOptionDropdown from '@/components/SortOptionDropdown'

export type SearchState = {
  searchQuery: string
  page: number
  selectedCuisines: string[]
  sortOption: string
}

const SearchPage = () => {
  const { city } = useParams()
  const navigate = useNavigate()

  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: '',
    page: 1,
    selectedCuisines: [],
    sortOption: 'bestMatch',
  })
  const [isExpanded, setIsExpanded] = useState<boolean>(false)

  const handleCityChange = (searchFormData: SearchForm) => {
    const newCity = searchFormData.searchQuery.trim()

    if (!newCity) return

    setSearchState({
      searchQuery: '',
      page: 1,
      selectedCuisines: [],
      sortOption: 'bestMatch',
    })

    navigate(`/recherche/${encodeURIComponent(newCity)}`)
  }

  const { results, isLoading, isError } = useSearchRestaurants(
    searchState,
    city,
  )

  const setSortOption = (sortOption: string) => {
    setSearchState((prevState) => ({
      ...prevState,
      sortOption,
      page: 1,
    }))
  }

  const setSelectedCuisines = (selectedCuisines: string[]) => {
    setSearchState((prevState) => ({
      ...prevState,
      selectedCuisines,
      page: 1,
    }))
  }

  const setPage = (page: number) => {
    setSearchState((prevState) => ({ ...prevState, page }))
  }

  const setSearchQuery = (searchFormData: SearchForm) => {
    setSearchState((prevState) => ({
      ...prevState,
      searchQuery: searchFormData.searchQuery,
      page: 1,
    }))
  }

  const resetSearch = () => {
    setSearchState((prevState) => ({
      ...prevState,
      searchQuery: '',
      page: 1,
    }))
  }

  if (isLoading) {
    return <span>Chargement...</span>
  }

  if (isError) {
    return <span>Impossible de récupérer les restaurants</span>
  }

  if (!results || !city) {
    return <span>Aucun résultat trouvé</span>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-5">
      <div id="cuisines-list">
        <CuisineFilter
          selectedCuisines={searchState.selectedCuisines}
          onChange={setSelectedCuisines}
          isExpanded={isExpanded}
          onExpandedClick={() =>
            setIsExpanded((prevIsExpanded) => !prevIsExpanded)
          }
        />
      </div>
      <div id="main-content" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Ville de livraison</span>
          <SearchBar
            searchQuery={city}
            onSubmit={handleCityChange}
            placeHolder="Ex : Los Santos, Vice City..."
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">
            Que souhaitez-vous manger ?
          </span>
          <SearchBar
            searchQuery={searchState.searchQuery}
            onSubmit={setSearchQuery}
            placeHolder="Rechercher un restaurant ou une cuisine"
            onReset={resetSearch}
          />
        </div>
        <div className="justify-between flex-col flex gap-3 lg:flex-row">
          <SearchResultInfo total={results.pagination.totalItems} city={city} />
          <SortOptionDropdown
            sortOption={searchState.sortOption}
            onChange={(value) => setSortOption(value)}
          />
        </div>
        {results.data.length === 0 ? (
          <div className="rounded-lg bg-gray-50 p-10 text-center flex flex-col gap-5">
            <div>
              <h2 className="text-xl font-bold">Aucun restaurant trouvé</h2>

              <p className="mt-2 text-gray-500">
                Essayez de modifier votre recherche ou vos filtres.
              </p>
            </div>

            <DemoCityLinks
              onSelect={(city) => handleCityChange({ searchQuery: city })}
            />
          </div>
        ) : (
          results.data.map((restaurant) => (
            <SearchResultCard key={restaurant._id} restaurant={restaurant} />
          ))
        )}
        {results.pagination.totalPages > 1 && (
          <PaginationSelector
            page={results.pagination.page}
            pages={results.pagination.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  )
}

export default SearchPage
