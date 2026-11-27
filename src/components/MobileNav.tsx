import { useAuth0 } from '@auth0/auth0-react'
import { CircleUserRound, Menu } from 'lucide-react'

import MobileNavLinks from './MobileNavLinks'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet'
import { Separator } from './ui/separator'
import { Button } from './ui/button'
import PendingOrdersBadge from './PendingOrdersBadge'

type Props = {
  pendingOrdersCount: number
}

const MobileNav = ({ pendingOrdersCount }: Props) => {
  const { isAuthenticated, loginWithRedirect, user } = useAuth0()

  return (
    <Sheet>
      <SheetTrigger className="relative" aria-label="Menu principal">
        <Menu className="text-orange-500" />
        <PendingOrdersBadge
          count={pendingOrdersCount}
          className="absolute -top-2 -right-2"
        />
      </SheetTrigger>
      <SheetContent className="space-y-3">
        <SheetTitle>
          {isAuthenticated ? (
            <span className="flex items-center font-bold gap-2">
              <CircleUserRound className="text-orange-500" />
              {user?.email}
            </span>
          ) : (
            <span>Bienvenue sur 6StarsFood.com</span>
          )}
        </SheetTitle>
        <Separator />
        <SheetDescription className="flex flex-col gap-4">
          {isAuthenticated ? (
            <MobileNavLinks pendingOrdersCount={pendingOrdersCount} />
          ) : (
            <Button
              onClick={() => loginWithRedirect()}
              className="flex-1 font-bold bg-orange-500"
            >
              Connexion
            </Button>
          )}
        </SheetDescription>
      </SheetContent>
    </Sheet>
  )
}

export default MobileNav
