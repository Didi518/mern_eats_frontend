import UserProfileForm from '@/forms/user-profile-form/UserProfileForm'

import { useGetMyUser, useUpdateMyUser } from '@/api/myUserApi'

import { Button } from '@/components/ui/button'

const UserProfilePage = () => {
  const {
    currentUser,
    isLoading: isGetLoading,
    isError,
    refetch,
  } = useGetMyUser()

  const { updateUser, isLoading: isUpdateLoading } = useUpdateMyUser()

  if (isGetLoading) {
    return <p className="text-center py-10">Chargement du profil...</p>
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <p className="text-red-500">
          Récupération des données utilisateur impossible.
        </p>

        <Button type="button" variant="outline" onClick={() => refetch()}>
          Réessayer
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {isError && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-red-500">Impossible d'actualiser votre profil.</p>

          <Button type="button" variant="outline" onClick={() => refetch()}>
            Réessayer
          </Button>
        </div>
      )}

      <UserProfileForm
        currentUser={currentUser}
        onSave={updateUser}
        isLoading={isUpdateLoading}
      />
    </div>
  )
}

export default UserProfilePage
