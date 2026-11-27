import {
  useCreateMyRestaurant,
  useGetMyRestaurant,
  useGetMyRestaurantOrders,
  useUpdateMyRestaurant,
} from '@/api/myRestaurantApi'

import ManageRestaurantForm from '@/forms/manage-restaurant-form/ManageRestaurantForm'
import OrderItemCard from '@/components/OrderItemCard'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Button } from '@/components/ui/button'

const ManageRestaurantPage = () => {
  const { createRestaurant, isLoading: isCreateLoading } =
    useCreateMyRestaurant()

  const { restaurant, isError: isRestaurantError } = useGetMyRestaurant()

  const { updateRestaurant, isLoading: isUpdateLoading } =
    useUpdateMyRestaurant()

  const isEditing = !!restaurant

  const {
    orders,
    isLoading: isOrdersLoading,
    isError: isOrdersError,
    refetch: refetchOrders,
  } = useGetMyRestaurantOrders(isEditing)

  if (restaurant === undefined) {
    if (isRestaurantError) {
      return (
        <p className="text-center text-red-500 py-10">
          Impossible de récupérer votre restaurant. Veuillez réessayer.
        </p>
      )
    }

    return <p className="text-center py-10">Chargement du restaurant...</p>
  }

  const activeOrdersCount =
    orders?.filter((order) => order.status !== 'livrée').length ?? 0

  return (
    <Tabs defaultValue="orders">
      <TabsList>
        <TabsTrigger value="orders">Commandes</TabsTrigger>
        <TabsTrigger value="manage-restaurant">Gestion Restaurant</TabsTrigger>
      </TabsList>
      <TabsContent
        value="orders"
        className="space-y-5 bg-gray-50 p-10 rounded-lg"
      >
        {!isEditing ? (
          <p>Créez votre restaurant pour commencer à recevoir des commandes.</p>
        ) : isOrdersLoading ? (
          <p>Chargement des commandes...</p>
        ) : (
          <>
            {isOrdersError && (
              <div className="space-y-3">
                <p className="text-red-500">
                  Impossible d'actualiser les commandes.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => refetchOrders()}
                >
                  Réessayer
                </Button>
              </div>
            )}
            {orders && (
              <>
                <h2 className="text-2xl font-bold">
                  {activeOrdersCount} commande(s) active(s)
                </h2>

                {orders.length === 0 ? (
                  <p>Vous n'avez pas encore reçu de commande.</p>
                ) : (
                  orders.map((order) => (
                    <OrderItemCard key={order._id} order={order} />
                  ))
                )}
              </>
            )}
          </>
        )}
      </TabsContent>
      <TabsContent value="manage-restaurant">
        <ManageRestaurantForm
          restaurant={restaurant}
          onSave={isEditing ? updateRestaurant : createRestaurant}
          isLoading={isCreateLoading || isUpdateLoading}
        />
      </TabsContent>
    </Tabs>
  )
}

export default ManageRestaurantPage
