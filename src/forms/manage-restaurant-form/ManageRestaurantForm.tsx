import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import DetailsSection from './DetailsSection'
import CuisinesSection from './CuisinesSection'
import MenuItemsSection from './MenuItemsSection'
import ImageSection from './ImageSection'
import LoadingButton from '@/components/LoadingButton'
import { Form } from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Restaurant } from '@/types/types'

const requiredText = (message: string) =>
  z.string().trim().min(1, message).max(100, '100 caractères maximum')

const requiredNumber = (message: string) =>
  z
    .union([z.number(), z.string().trim().min(1, message)])
    .pipe(z.coerce.number({ error: message }))

const formSchema = z
  .object({
    restaurantName: requiredText('Le nom du restaurant est requis'),

    city: requiredText('La ville du restaurant est requise'),

    country: requiredText('Le pays du restaurant est requis'),

    deliveryPrice: requiredNumber('Le prix de la livraison est requis')
      .refine(
        (price) => price >= 0,
        'Le prix de la livraison ne peut pas être négatif',
      )
      .refine(
        (price) => Number.isSafeInteger(Math.round(price * 100)),
        'Le prix de livraison est trop élevé',
      ),

    estimatedDeliveryTime: requiredNumber(
      'Le délai de livraison est requis',
    ).refine(
      (time) => Number.isSafeInteger(time) && time >= 1,
      'Le délai doit être un nombre entier positif',
    ),

    cuisines: z
      .array(requiredText('Type de cuisine invalide'))
      .min(1, 'Sélectionnez au moins un type de cuisine')
      .max(30, '30 types de cuisine maximum'),

    menuItems: z
      .array(
        z.object({
          _id: z
            .string()
            .regex(/^[a-f\d]{24}$/i)
            .optional(),

          name: requiredText('Le nom du plat est requis'),

          price: requiredNumber('Le prix du plat est requis')
            .refine((price) => price >= 0.01, 'Le prix minimum est de 0,01 €')
            .refine(
              (price) => Number.isSafeInteger(Math.round(price * 100)),
              'Le prix du plat est trop élevé',
            ),
        }),
      )
      .min(1, 'Veuillez ajouter au moins un plat')
      .max(100, '100 plats maximum'),
    imageUrl: z.string().optional(),
    imageFile: z
      .instanceof(File, {
        message: 'Le fichier image est invalide',
      })
      .refine(
        (file) => file.size <= 5 * 1024 * 1024,
        'La taille maximale de l’image est de 5 Mo',
      )
      .refine(
        (file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
        'Seuls les formats JPEG, PNG et WebP sont autorisés',
      )
      .nullable()
      .optional(),
  })
  .refine((data) => data.imageUrl || data.imageFile, {
    message: 'Veuillez sélectionner une image pour votre restaurant',
    path: ['imageFile'],
  })

type RestaurantFormInput = z.input<typeof formSchema>
type RestaurantFormData = z.output<typeof formSchema>

type Props = {
  restaurant?: Restaurant | null
  onSave: (restaurantFormData: FormData) => void
  isLoading: boolean
}

const ManageRestaurantForm = ({ onSave, isLoading, restaurant }: Props) => {
  const form = useForm<RestaurantFormInput, unknown, RestaurantFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      restaurantName: '',
      city: '',
      country: '',
      deliveryPrice: '',
      estimatedDeliveryTime: '',
      cuisines: [],
      menuItems: [
        {
          name: '',
          price: '',
        },
      ],
      imageUrl: '',
      imageFile: null,
    },
  })

  useEffect(() => {
    if (!restaurant) {
      return
    }

    const deliveryPriceFormatted = restaurant.deliveryPrice / 100

    const menuItemsFormatted = restaurant.menuItems.map((menuItem) => ({
      ...menuItem,
      price: menuItem.price / 100,
    }))

    const updatedRestaurant = {
      ...restaurant,
      deliveryPrice: deliveryPriceFormatted,
      menuItems: menuItemsFormatted,
      imageFile: null,
    }

    form.reset(updatedRestaurant)
  }, [form, restaurant])

  const onSubmit = (formDataJson: RestaurantFormData) => {
    const formData = new FormData()

    formData.append('restaurantName', formDataJson.restaurantName)
    formData.append('city', formDataJson.city)
    formData.append('country', formDataJson.country)

    formData.append(
      'deliveryPrice',
      Math.round(formDataJson.deliveryPrice * 100).toString(),
    )
    formData.append(
      'estimatedDeliveryTime',
      formDataJson.estimatedDeliveryTime.toString(),
    )

    formDataJson.cuisines.forEach((cuisine, index) => {
      formData.append(`cuisines[${index}]`, cuisine)
    })
    formDataJson.menuItems.forEach((menuItem, index) => {
      if (menuItem._id) {
        formData.append(`menuItems[${index}][_id]`, menuItem._id)
      }

      formData.append(`menuItems[${index}][name]`, menuItem.name)

      formData.append(
        `menuItems[${index}][price]`,
        Math.round(menuItem.price * 100).toString(),
      )
    })

    if (formDataJson.imageFile) {
      formData.append('imageFile', formDataJson.imageFile)
    }

    onSave(formData)
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 bg-gray-50 p-10 rounded-lg"
      >
        <DetailsSection />
        <Separator />
        <CuisinesSection />
        <Separator />
        <MenuItemsSection />
        <Separator />
        <ImageSection />
        {isLoading ? <LoadingButton /> : <Button type="submit">Valider</Button>}
      </form>
    </Form>
  )
}

export default ManageRestaurantForm
