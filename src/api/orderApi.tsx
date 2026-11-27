import { toast } from 'sonner'
import { useState } from 'react'
import { useMutation, useQueries, useQuery } from 'react-query'
import { useAuth0 } from '@auth0/auth0-react'

import { CheckoutSessionRequest, Order, PaginatedResponse } from '@/types/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const useGetMyOrders = (page = 1) => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const getMyOrdersRequest = async (): Promise<PaginatedResponse<Order>> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/order?page=${page}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error('Echec de la récupération des commandes')
    }

    return response.json()
  }

  const { data, isLoading, isFetching, isError } = useQuery(
    ['fetchMyOrdersPaginated', user?.sub, page],
    getMyOrdersRequest,
    {
      enabled: isAuthenticated && !!user?.sub,
      refetchInterval: 5000,
      refetchOnWindowFocus: true,
    },
  )

  return {
    orders: data?.data,
    pagination: data?.pagination,
    isLoading,
    isFetching,
    isError,
  }
}

type CheckoutSessionResponse = {
  url: string
  orderId: string
}

export const useCreateCheckoutSession = () => {
  const { getAccessTokenSilently } = useAuth0()

  const createCheckoutSessionRequest = async (
    checkoutSessionRequest: CheckoutSessionRequest,
  ): Promise<CheckoutSessionResponse> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(
      `${API_BASE_URL}/order/checkout/create-checkout-session`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(checkoutSessionRequest),
      },
    )

    if (!response.ok) {
      throw new Error('Création de session de commande impossible')
    }

    return response.json()
  }

  const { mutateAsync: createCheckoutSession, isLoading } = useMutation(
    createCheckoutSessionRequest,
    {
      onError: (error: Error) => {
        toast.error(error.message)
      },
    },
  )

  return { createCheckoutSession, isLoading }
}

type PendingCheckout = {
  orderId: string
  cartSnapshot: string
}

const readPendingCheckout = (key: string): PendingCheckout | null => {
  try {
    const stored = sessionStorage.getItem(key)

    if (!stored) return null

    const pending = JSON.parse(stored)

    if (
      typeof pending?.orderId !== 'string' ||
      !/^[a-f\d]{24}$/i.test(pending.orderId) ||
      typeof pending?.cartSnapshot !== 'string'
    ) {
      return null
    }

    return pending
  } catch {
    return null
  }
}

export const usePendingCheckoutCleanup = () => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const [pendingCheckouts, setPendingCheckouts] = useState(() =>
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith('pendingCheckout-'))
      .flatMap((key) => {
        const pending = readPendingCheckout(key)

        return pending ? [{ key, orderId: pending.orderId }] : []
      }),
  )

  useQueries(
    pendingCheckouts.map(({ key, orderId }) => ({
      queryKey: ['fetchMyOrderById', user?.sub, orderId],

      queryFn: async (): Promise<Order | null> => {
        const accessToken = await getAccessTokenSilently()

        const response = await fetch(`${API_BASE_URL}/order/${orderId}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

        if (response.status === 404) {
          return null
        }

        if (!response.ok) {
          throw new Error('Impossible de vérifier le paiement')
        }

        return response.json()
      },

      enabled: isAuthenticated && !!user?.sub,
      refetchInterval: 5000,
      retry: false,

      onSuccess: (order: Order | null) => {
        const stopPolling = () => {
          setPendingCheckouts((previous) =>
            previous.filter((item) => item.key !== key),
          )
        }

        if (!order) {
          stopPolling()
          return
        }

        const isPaid = [
          'réglée',
          'enCours',
          'livraisonEnRoute',
          'livrée',
        ].includes(order.status)

        if (!isPaid) return

        const pending = readPendingCheckout(key)

        if (
          pending?.orderId === order._id &&
          key === `pendingCheckout-${order.restaurant?._id}`
        ) {
          const cartKey = `cartItems-${order.restaurant._id}`

          if (sessionStorage.getItem(cartKey) === pending.cartSnapshot) {
            sessionStorage.removeItem(cartKey)
          }

          sessionStorage.removeItem(key)
        }

        stopPolling()
      },
    })),
  )
}
