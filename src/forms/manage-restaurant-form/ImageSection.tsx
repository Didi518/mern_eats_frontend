import { useEffect, useRef } from 'react'
import { useFormContext } from 'react-hook-form'

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AspectRatio } from '@/components/ui/aspect-ratio'

const ImageSection = () => {
  const { control, watch } = useFormContext()

  const existingImageUrl = watch('imageUrl')
  const imageFile = watch('imageFile')

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!imageFile && fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [imageFile])

  return (
    <div className="space-y-2">
      <div>
        <h2 className="text-2xl font-bold">Image</h2>
        <FormDescription>
          Ajoutez une image pour présenter votre restaurant. Une nouvelle image
          remplacera celle déjà existante. Formats acceptés : JPEG, PNG et WebP
          (5 Mo maximum).
        </FormDescription>
      </div>
      <div className="flex flex-col gap-8 md:w-[50%]">
        {existingImageUrl && (
          <AspectRatio ratio={16 / 9}>
            <img
              src={existingImageUrl}
              alt="Image du restaurant"
              className="rounded-md object-cover h-full w-full"
            />
          </AspectRatio>
        )}
        <FormField
          control={control}
          name="imageFile"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  ref={fileInputRef}
                  className="bg-white"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={(event) =>
                    field.onChange(event.target.files?.[0] ?? null)
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}

export default ImageSection
