import { Link } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { CircleUserRound } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Separator } from './ui/separator'
import { Button } from './ui/button'
import { useAppLogout } from '@/hooks/useAppLogout'

const UsernameMenu = () => {
  const { user } = useAuth0()
  const { handleLogout } = useAppLogout()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center px-3 font-bold hover:text-orange-500 gap-2">
        <CircleUserRound className="text-orange-500" />
        {user?.email}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <Link
            to="/mon-restaurant"
            className="font-bold hover:text-orange-500"
          >
            Mon Restaurant
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Link
            to="/profil-utilisateur"
            className="font-bold hover:text-orange-500"
          >
            Mon Profil
          </Link>
        </DropdownMenuItem>
        <Separator />
        <DropdownMenuItem>
          <Button
            onClick={handleLogout}
            className="flex flex-1 font-bold bg-orange-500"
          >
            Déconnexion
          </Button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UsernameMenu
