import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import LoadingButton from '@/components/LoadingButton'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { User } from '@/types/types'

const requiredText = (message: string, maxLength = 100) =>
  z
    .string()
    .trim()
    .min(1, message)
    .max(maxLength, `${maxLength} caractères maximum`)

const formSchema = z.object({
  email: z.string().optional(),

  name: requiredText('Le nom est requis'),

  addressLine1: requiredText("L'adresse est requise", 200),

  city: requiredText('La ville est requise'),

  zipCode: requiredText('Le code postal est requis', 20),

  country: requiredText('Le pays est requis'),
})

export type UserFormData = z.infer<typeof formSchema>

const getFormValues = (user: User): UserFormData => ({
  email: user.email ?? '',
  name: user.name ?? '',
  addressLine1: user.addressLine1 ?? '',
  city: user.city ?? '',
  zipCode: user.zipCode ?? '',
  country: user.country ?? '',
})

type Props = {
  currentUser: User
  onSave: (userProfileData: UserFormData) => void
  isLoading: boolean
  title?: string
  buttonText?: string
}

const UserProfileForm = ({
  onSave,
  isLoading,
  currentUser,
  title = 'Profil Utilisateur',
  buttonText = 'Valider',
}: Props) => {
  const form = useForm<UserFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: getFormValues(currentUser),
  })

  useEffect(() => {
    form.reset(getFormValues(currentUser))
  }, [currentUser, form])

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSave)}
        className="space-y-4 bg-gray-50 rounded-lg md:p-10"
      >
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <FormDescription>
            Regardez et modifiez vos informations ici
          </FormDescription>
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input {...field} disabled className="bg-white" />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom</FormLabel>
              <FormControl>
                <Input {...field} className="bg-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-col md:flex-row gap-4">
          <FormField
            control={form.control}
            name="addressLine1"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Adresse</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-white" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="zipCode"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Code Postal</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-white" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Ville</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-white" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Pays</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-white" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {isLoading ? (
          <LoadingButton />
        ) : (
          <Button type="submit" className="bg-orange-500">
            {buttonText}
          </Button>
        )}
      </form>
    </Form>
  )
}

export default UserProfileForm
