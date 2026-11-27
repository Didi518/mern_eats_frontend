import { toast } from 'sonner'
import { useAuth0 } from '@auth0/auth0-react'
import { useMutation, useQuery, useQueryClient } from 'react-query'

import { Order, OrderStatus, Restaurant } from '@/types/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const useGetMyRestaurant = () => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const getMyRestaurantRequest = async (): Promise<Restaurant | null> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/my/restaurant`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (response.status === 404) {
      return null
    }

    if (!response.ok) {
      throw new Error('Echec lors de la récupération du restaurant')
    }

    return response.json()
  }

  const {
    data: restaurant,
    isLoading,
    isError,
  } = useQuery(['fetchMyRestaurant', user?.sub], getMyRestaurantRequest, {
    enabled: isAuthenticated && !!user?.sub,
    retry: false,
  })

  return { restaurant, isLoading, isError }
}

export const useCreateMyRestaurant = () => {
  const { getAccessTokenSilently, user } = useAuth0()
  const queryClient = useQueryClient()

  const createMyRestaurantRequest = async (
    restaurantFormData: FormData,
  ): Promise<Restaurant> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/my/restaurant`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: restaurantFormData,
    })

    if (!response.ok) {
      throw new Error('Echec lors de la création du restaurant')
    }

    return response.json()
  }

  const { mutate: createRestaurant, isLoading } = useMutation(
    createMyRestaurantRequest,
    {
      onSuccess: (createdRestaurant) => {
        queryClient.setQueryData(
          ['fetchMyRestaurant', user?.sub],
          createdRestaurant,
        )

        queryClient.setQueryData(
          ['fetchRestaurant', createdRestaurant._id],
          createdRestaurant,
        )

        queryClient.invalidateQueries(['searchRestaurantsPaginated'])

        toast.success('Restaurant créé avec succès !')
      },

      onError: (error: Error) => {
        toast.error(error.message)
      },
    },
  )

  return { createRestaurant, isLoading }
}

export const useUpdateMyRestaurant = () => {
  const { getAccessTokenSilently, user } = useAuth0()
  const queryClient = useQueryClient()

  const updateMyRestaurantRequest = async (
    restaurantFormData: FormData,
  ): Promise<Restaurant> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/my/restaurant`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: restaurantFormData,
    })

    if (!response.ok) {
      throw new Error('Echec de la mise à jour du restaurant')
    }

    return response.json()
  }

  const { mutate: updateRestaurant, isLoading } = useMutation(
    updateMyRestaurantRequest,
    {
      onSuccess: (updatedRestaurant) => {
        queryClient.setQueryData(
          ['fetchMyRestaurant', user?.sub],
          updatedRestaurant,
        )

        queryClient.setQueryData(
          ['fetchRestaurant', updatedRestaurant._id],
          updatedRestaurant,
        )

        queryClient.invalidateQueries(['searchRestaurantsPaginated'])

        toast.success('Restaurant mis à jour !')
      },

      onError: (error: Error) => {
        toast.error(error.message)
      },
    },
  )

  return { updateRestaurant, isLoading }
}

export const useGetMyRestaurantOrders = (hasRestaurant: boolean) => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const getMyRestaurantOrdersRequest = async ({
    signal,
  }: {
    signal?: AbortSignal
  }): Promise<Order[]> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/my/restaurant/order`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal,
    })

    if (!response.ok) {
      throw new Error('Echec lors de la récupération des commandes')
    }

    return response.json()
  }

  const {
    data: orders,
    isLoading,
    isError,
    refetch,
  } = useQuery(
    ['fetchMyRestaurantOrders', user?.sub],
    getMyRestaurantOrdersRequest,
    {
      enabled: isAuthenticated && !!user?.sub && hasRestaurant,

      retry: false,
      refetchInterval: 10000,
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: true,
    },
  )

  return { orders, isLoading, isError, refetch }
}

type UpdateStatusOrderRequest = {
  orderId: string
  status: OrderStatus
}

type UpdateStatusOrderResponse = Pick<Order, '_id' | 'status'>

export const useUpdateMyRestaurantOrder = () => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const queryClient = useQueryClient()

  const ordersQueryKey = ['fetchMyRestaurantOrders', user?.sub]

  const updateMyRestaurantOrder = async (
    updateStatusOrderRequest: UpdateStatusOrderRequest,
  ): Promise<UpdateStatusOrderResponse> => {
    if (!isAuthenticated || !user?.sub) {
      throw new Error('Utilisateur non authentifié')
    }

    const accessToken = await getAccessTokenSilently()

    const { orderId, status } = updateStatusOrderRequest

    const response = await fetch(
      `${API_BASE_URL}/my/restaurant/order/${orderId}/status`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      },
    )

    if (response.status === 409) {
      throw new Error(
        'La commande a déjà été modifiée ou la transition est invalide',
      )
    }

    if (!response.ok) {
      throw new Error('Echec lors de la mise à jour du statut')
    }

    return response.json()
  }

  const { mutate: updateRestaurantStatus, isLoading } = useMutation(
    updateMyRestaurantOrder,
    {
      onSuccess: async (updatedOrder) => {
        await queryClient.cancelQueries(ordersQueryKey, { exact: true })

        const cachedOrders = queryClient.getQueryData<Order[]>(ordersQueryKey)

        if (cachedOrders) {
          queryClient.setQueryData<Order[]>(
            ordersQueryKey,
            cachedOrders.map((order) =>
              order._id === updatedOrder._id
                ? {
                    ...order,
                    status: updatedOrder.status,
                  }
                : order,
            ),
          )
        }

        toast.success('Commande mise à jour')

        await queryClient.invalidateQueries(ordersQueryKey, { exact: true })
      },

      onError: async (error: Error) => {
        toast.error(error.message)

        await queryClient.invalidateQueries(ordersQueryKey, { exact: true })
      },

      retry: false,
    },
  )

  return { updateRestaurantStatus, isLoading }
}
