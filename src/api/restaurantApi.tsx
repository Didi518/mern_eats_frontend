import { useQuery } from 'react-query'

import { Restaurant, RestaurantSearchResponse } from '@/types/types'

import type { SearchState } from '../pages/SearchPage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

class RestaurantApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
  }
}

const shouldRetry = (failureCount: number, error: Error) => {
  if (
    error instanceof RestaurantApiError &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return false
  }

  return failureCount < 1
}

export const useGetRestaurant = (restaurantId?: string) => {
  const getRestaurantByIdRequest = async (): Promise<Restaurant> => {
    const response = await fetch(`${API_BASE_URL}/restaurant/${restaurantId}`)

    if (!response.ok) {
      throw new RestaurantApiError(
        'Echec lors de la récupération du restaurant',
        response.status,
      )
    }

    return response.json()
  }

  const {
    data: restaurant,
    isLoading,
    isError,
    error,
  } = useQuery<Restaurant, Error>(
    ['fetchRestaurant', restaurantId],
    getRestaurantByIdRequest,
    {
      enabled: !!restaurantId,
      retry: shouldRetry,
    },
  )

  return { restaurant, isLoading, isError, error }
}

export const useSearchRestaurants = (
  searchState: SearchState,
  city?: string,
) => {
  const createSearchRequest = async (): Promise<RestaurantSearchResponse> => {
    const params = new URLSearchParams()

    params.set('searchQuery', searchState.searchQuery)
    params.set('page', searchState.page.toString())

    params.set('selectedCuisines', searchState.selectedCuisines.join(','))

    params.set('sortOption', searchState.sortOption)

    const response = await fetch(
      `${API_BASE_URL}/restaurant/search/${encodeURIComponent(
        city ?? '',
      )}?${params.toString()}`,
    )

    if (!response.ok) {
      throw new RestaurantApiError(
        'Echec lors de la récupération des restaurants',
        response.status,
      )
    }

    return response.json()
  }

  const {
    data: results,
    isLoading,
    isError,
    error,
  } = useQuery<RestaurantSearchResponse, Error>(
    ['searchRestaurantsPaginated', city, searchState],
    createSearchRequest,
    {
      enabled: !!city?.trim(),
      retry: shouldRetry,
    },
  )

  return { results, isLoading, isError, error }
}
