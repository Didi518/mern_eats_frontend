import { Link } from 'react-router-dom'

import { Button } from './ui/button'
import { useAppLogout } from '@/hooks/useAppLogout'

const MobileNavLinks = () => {
  const { handleLogout } = useAppLogout()

  return (
    <>
      <Link
        to="/commande-statut"
        className="bg-white items-center font-bold hover:text-orange-500"
      >
        Mes Commandes
      </Link>
      <Link
        to="/mon-restaurant"
        className="bg-white items-center font-bold hover:text-orange-500"
      >
        Mon Restaurant
      </Link>
      <Link
        to="/profil-utilisateur"
        className="bg-white items-center font-bold hover:text-orange-500"
      >
        Profil Utilisateur
      </Link>
      <Button
        onClick={handleLogout}
        className="flex items-center font-bold hover:bg-gray-500"
      >
        Déconnexion
      </Button>
    </>
  )
}

export default MobileNavLinks
