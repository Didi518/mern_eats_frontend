export type User = {
  _id: string
  email: string
  name: string
  addressLine1: string
  zipCode: string
  city: string
  country: string
}

export type MenuItem = {
  _id: string
  name: string
  price: number
}

export type Restaurant = {
  _id: string
  user: string
  restaurantName: string
  city: string
  country: string
  deliveryPrice: number
  estimatedDeliveryTime: number
  cuisines: string[]
  menuItems: MenuItem[]
  imageUrl: string
  lastUpdated: string
}

export type OrderStatus =
  | 'commandée'
  | 'réglée'
  | 'enCours'
  | 'livraisonEnRoute'
  | 'livrée'

export type Order = {
  _id: string
  restaurant: Restaurant
  user: User
  cartItems: {
    menuItemId: string
    name: string
    quantity: string
  }[]
  deliveryDetails: {
    name: string
    addressLine1: string
    zipCode: string
    city: string
    email: string
  }
  totalAmount: number
  status: OrderStatus
  createdAt: string
  restaurantId: string
}

export type RestaurantSearchResponse = PaginatedResponse<Restaurant>

export type CheckoutSessionRequest = {
  cartItems: {
    menuItemId: string
    name: string
    quantity: string
  }[]
  deliveryDetails: {
    email: string
    name: string
    addressLine1: string
    zipCode: string
    city: string
  }
  restaurantId: string
}

export type Pagination = {
  page: number
  limit: number
  offset: number
  totalItems: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export type PaginatedResponse<T> = {
  data: T[]
  pagination: Pagination
}
