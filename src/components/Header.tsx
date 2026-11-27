import { Link } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'

import {
  useGetMyRestaurant,
  useGetMyRestaurantOrders,
} from '@/api/myRestaurantApi'

import MobileNav from './MobileNav'
import MainNav from './MainNav'

const Header = () => {
  const { isAuthenticated } = useAuth0()

  const { restaurant } = useGetMyRestaurant()

  const { orders } = useGetMyRestaurantOrders(!!restaurant)

  const pendingOrdersCount = isAuthenticated
    ? (orders?.filter((order) => order.status === 'réglée').length ?? 0)
    : 0

  return (
    <div className="border-b-2 border-b-orange-500 py-6">
      <div className="container mx-auto flex justify-between items-center">
        <Link
          to="/"
          className="text-3xl font-bold tracking-tight text-orange-500"
        >
          6StarsFood.com
        </Link>

        <div className="md:hidden">
          <MobileNav pendingOrdersCount={pendingOrdersCount} />
        </div>

        <div className="hidden md:block">
          <MainNav pendingOrdersCount={pendingOrdersCount} />
        </div>
      </div>
    </div>
  )
}

export default Header
