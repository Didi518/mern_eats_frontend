import { Link } from 'react-router-dom'

import { Button } from './ui/button'
import { useAppLogout } from '@/hooks/useAppLogout'
import PendingOrdersBadge from './PendingOrdersBadge'

type Props = {
  pendingOrdersCount: number
}

const MobileNavLinks = ({ pendingOrdersCount }: Props) => {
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
        className="flex items-center justify-between gap-3 bg-white font-bold hover:text-orange-500"
      >
        Mon Restaurant
        <PendingOrdersBadge count={pendingOrdersCount} />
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
