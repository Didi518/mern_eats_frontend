import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'sonner'
import { useAuth0 } from '@auth0/auth0-react'

import { User } from '@/types/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

class UserApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
  }
}

export const useGetMyUser = () => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const getMyUserRequest = async ({
    signal,
  }: {
    signal?: AbortSignal
  }): Promise<User> => {
    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/my/user`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal,
    })

    if (!response.ok) {
      throw new UserApiError(
        "Echec de la récupération de l'utilisateur",
        response.status,
      )
    }

    return response.json()
  }

  const {
    data: currentUser,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<User, Error>(['fetchCurrentUser', user?.sub], getMyUserRequest, {
    enabled: isAuthenticated && !!user?.sub,

    retry: (failureCount, error) => {
      if (
        error instanceof UserApiError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false
      }

      return failureCount < 1
    },

    onError: (error) => {
      if (error instanceof UserApiError && [401, 403].includes(error.status)) {
        return
      }

      toast.error(error.message)
    },
  })

  return { currentUser, isLoading, isError, error, refetch }
}

type CreateUserResult = 'ready' | 'verification-required'

export const useCreateMyUser = () => {
  const { getAccessTokenSilently, user } = useAuth0()
  const queryClient = useQueryClient()

  const createMyUserRequest = async (
    forceRefresh: boolean,
  ): Promise<CreateUserResult> => {
    const accessToken = await getAccessTokenSilently({
      cacheMode: forceRefresh ? 'off' : 'on',
    })

    const response = await fetch(`${API_BASE_URL}/my/user`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (response.status === 403) {
      return 'verification-required'
    }

    if (!response.ok) {
      throw new Error('Echec lors de la création du compte')
    }

    return 'ready'
  }

  const {
    mutateAsync: createUser,
    data,
    isLoading,
    isError,
    isSuccess,
  } = useMutation(createMyUserRequest, {
    onSuccess: (result) => {
      if (result === 'ready') {
        queryClient.invalidateQueries(['fetchCurrentUser', user?.sub])
      }
    },
  })

  return {
    createUser,
    isLoading,
    isError,
    isSuccess: isSuccess && data === 'ready',
  }
}

type UpdateMyUserRequest = {
  name: string
  addressLine1: string
  zipCode: string
  city: string
  country: string
}

export const useUpdateMyUser = () => {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0()

  const queryClient = useQueryClient()
  const userQueryKey = ['fetchCurrentUser', user?.sub]

  const updateMyUserRequest = async (
    formData: UpdateMyUserRequest,
  ): Promise<User> => {
    if (!isAuthenticated || !user?.sub) {
      throw new Error('Utilisateur non authentifié')
    }

    const accessToken = await getAccessTokenSilently()

    const response = await fetch(`${API_BASE_URL}/my/user`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: formData.name,
        addressLine1: formData.addressLine1,
        zipCode: formData.zipCode,
        city: formData.city,
        country: formData.country,
      }),
    })

    if (!response.ok) {
      throw new UserApiError(
        'Echec lors de la mise à jour du compte',
        response.status,
      )
    }

    return response.json()
  }

  const { mutate: updateUser, isLoading } = useMutation(updateMyUserRequest, {
    onSuccess: async (updatedUser) => {
      await queryClient.cancelQueries(userQueryKey, {
        exact: true,
      })

      queryClient.setQueryData<User>(userQueryKey, updatedUser)

      toast.success('Profil utilisateur mis à jour !')
    },

    onError: (error: Error) => {
      toast.error(error.message)
    },

    retry: false,
  })

  return { updateUser, isLoading }
}
