import { useAuth0 } from '@auth0/auth0-react'
import { useQueryClient } from 'react-query'
import { toast } from 'sonner'

export const useAppLogout = () => {
  const { logout } = useAuth0()
  const queryClient = useQueryClient()

  const handleLogout = async () => {
    try {
      await queryClient.cancelQueries()

      queryClient.clear()

      Object.keys(sessionStorage)
        .filter(
          (key) =>
            key.startsWith('cartItems-') || key.startsWith('pendingCheckout-'),
        )
        .forEach((key) => sessionStorage.removeItem(key))

      await logout({
        logoutParams: {
          returnTo: window.location.origin,
        },
      })
    } catch (error) {
      console.error('Erreur lors de la déconnexion', error)
      toast.error('Impossible de terminer la déconnexion')
    }
  }

  return { handleLogout }
}
