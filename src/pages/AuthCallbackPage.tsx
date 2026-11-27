import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { toast } from 'sonner'

import { useCreateMyUser } from '@/api/myUserApi'

type ProvisioningStatus = 'loading' | 'verification-required' | 'error'

const AuthCallbackPage = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const { user, isLoading, isAuthenticated, loginWithRedirect } = useAuth0()

  const { createUser } = useCreateMyUser()

  const [status, setStatus] = useState<ProvisioningStatus>('loading')

  const hasStarted = useRef(false)
  const isProcessing = useRef(false)
  const hasWarned = useRef(false)
  const lastCheck = useRef(0)
  const isMounted = useRef(false)

  const requestedReturnTo = location.state?.returnTo

  const returnTo =
    typeof requestedReturnTo === 'string' &&
    requestedReturnTo.startsWith('/') &&
    !requestedReturnTo.startsWith('//') &&
    !requestedReturnTo.includes('\\') &&
    requestedReturnTo.split(/[?#]/)[0] !== '/auth-callback'
      ? requestedReturnTo
      : '/'

  useEffect(() => {
    isMounted.current = true

    return () => {
      isMounted.current = false
    }
  }, [])

  const checkUser = useCallback(
    async (forceRefresh: boolean) => {
      if (isProcessing.current) return

      isProcessing.current = true
      lastCheck.current = Date.now()

      setStatus('loading')

      try {
        const result = await createUser(forceRefresh)

        if (!isMounted.current) return

        if (result === 'verification-required') {
          setStatus('verification-required')

          if (!hasWarned.current) {
            toast.warning(
              'Veuillez confirmer votre adresse email avant de pouvoir commander.',
            )

            hasWarned.current = true
          }

          return
        }

        if (hasWarned.current) {
          toast.success(
            'Adresse email vérifiée ! Vous pouvez désormais commander.',
          )
        }

        navigate(returnTo, { replace: true })
      } catch {
        if (!isMounted.current) return

        setStatus('error')

        toast.error('Impossible de finaliser votre connexion.')
      } finally {
        isProcessing.current = false
      }
    },
    [createUser, navigate, returnTo],
  )

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user?.sub || hasStarted.current) {
      return
    }

    hasStarted.current = true

    void checkUser(false)
  }, [isLoading, isAuthenticated, user?.sub, checkUser])

  useEffect(() => {
    if (status !== 'verification-required') return

    const handleReturn = () => {
      if (
        document.visibilityState !== 'visible' ||
        Date.now() - lastCheck.current < 3000
      ) {
        return
      }

      void checkUser(true)
    }

    document.addEventListener('visibilitychange', handleReturn)

    window.addEventListener('focus', handleReturn)

    return () => {
      document.removeEventListener('visibilitychange', handleReturn)

      window.removeEventListener('focus', handleReturn)
    }
  }, [status, checkUser])

  const handleLogin = () => {
    void loginWithRedirect({
      appState: { returnTo },
    }).catch(() => {
      toast.error('Impossible de relancer la connexion.')
    })
  }

  if (isLoading) {
    return <>Chargement...</>
  }

  if (!isAuthenticated) {
    return <button onClick={handleLogin}>Se connecter</button>
  }

  if (status === 'verification-required') {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Vérifiez votre adresse email</h1>

        <p>
          Veuillez confirmer votre adresse email avant de pouvoir commander.
        </p>

        <p className="text-sm text-gray-500">
          Votre compte sera activé lorsque vous reviendrez sur MERN Eats après
          vérification.
        </p>

        <button className="underline" onClick={() => void checkUser(true)}>
          J'ai vérifié mon adresse email
        </button>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p>Impossible de finaliser votre connexion.</p>

        <button onClick={() => void checkUser(true)}>Réessayer</button>

        <button onClick={handleLogin}>Se reconnecter</button>
      </div>
    )
  }

  return <>Chargement...</>
}

export default AuthCallbackPage
