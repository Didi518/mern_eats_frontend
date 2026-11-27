import { useState } from 'react'

import { Button } from '@/components/ui/button'

import OrderStatusDetail from '@/components/OrderStatusDetail'
import OrderStatusHeader from '@/components/OrderStatusHeader'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { useGetMyOrders, usePendingCheckoutCleanup } from '@/api/orderApi'

const OrderStatusPage = () => {
  const [page, setPage] = useState(1)

  usePendingCheckoutCleanup()

  const { orders, pagination, isLoading, isFetching, isError } =
    useGetMyOrders(page)

  if (isLoading) {
    return 'Chargement...'
  }

  if (isError) {
    return 'Impossible de récupérer vos commandes'
  }

  if (!orders || orders.length === 0) {
    return 'Aucune commande trouvée'
  }

  return (
    <div className="space-y-10">
      {orders.map((order) => (
        <div key={order._id} className="space-y-10 bg-gray-50 p-10 rounded-lg">
          <OrderStatusHeader order={order} />

          <div className="grid gap-10 md:grid-cols-2">
            <OrderStatusDetail order={order} />

            <AspectRatio ratio={16 / 5}>
              <img
                src={order.restaurant.imageUrl}
                alt={order.restaurant.restaurantName}
                className="rounded-md object-cover h-full w-full"
              />
            </AspectRatio>
          </div>
        </div>
      ))}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            disabled={!pagination.hasPrevPage || isFetching}
            onClick={() => setPage(pagination.page - 1)}
          >
            Précédent
          </Button>

          <span className="text-sm font-medium">
            Page {pagination.page} sur {pagination.totalPages}
          </span>

          <Button
            variant="outline"
            disabled={!pagination.hasNextPage || isFetching}
            onClick={() => setPage(pagination.page + 1)}
          >
            Suivant
          </Button>
        </div>
      )}
    </div>
  )
}

export default OrderStatusPage
