"use client"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { FilterDefinition, FilterValue } from "@/features/filters/models/filter-definition"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z, type ZodTypeAny } from "zod"

interface FilterDrawerProps<TSchema extends ZodTypeAny> {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: FilterDefinition[]
  onChange: (updatedFilter: FilterDefinition) => void
  onClear: () => void
  title?: string
  side?: "left" | "right"
  schema: TSchema
  onSubmit?: (data: z.infer<TSchema>) => void
}

export function FilterDrawer<TSchema extends ZodTypeAny>({
  open,
  onOpenChange,
  filters,
  onChange,
  onClear,
  title = "Filtros",
  side = "right",
  schema,
  onSubmit,
}: FilterDrawerProps<TSchema>) {
  const defaultValues = filters.reduce<Record<string, any>>(
    (acc, f) => ({ ...acc, [f.key]: f.value }),
    {}
  )

  const form = useForm<z.infer<TSchema>>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as z.infer<TSchema>,
  })

  const handleApply = form.handleSubmit((data) => {
    filters.forEach((f) => {
      const newValue = data[f.key]
      const shouldClean = f.cleanValueCondition?.(newValue)
      onChange({
        ...f,
        value: shouldClean ? undefined : newValue,
      })
    })
    onSubmit?.(data)
  })

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={side} className="flex flex-col gap-4 w-72 sm:w-80">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <SheetDescription>
          <Form {...form}>
            <form onSubmit={handleApply} className="flex-1 overflow-y-auto space-y-4">
              {filters.map((f) => {
                const Component = f.component
                return (
                  <FormField
                    key={f.key}
                    control={form.control}
                    name={f.key as any}
                    render={({ field }) => (
                      // <FormItem className="space-y-2">
                      //   <FormControl>
                          <Component
                            value={field.value}
                            onChange={(val: FilterValue<any>) => {
                              field.onChange(val.value)
                              const shouldClean = f.cleanValueCondition?.(val.value)
                              onChange({
                                ...f,
                                value: shouldClean ? undefined : val.value,
                                labelName: val.labelName,
                              })
                            }}
                          />
                      //   </FormControl>
                      //   <FormMessage />
                      // </FormItem>
                    )}
                  />
                )
              })}
              {onSubmit && (
                <Button type="submit" className="mt-4 w-full">
                  Aplicar filtros
                </Button>
              )}
            </form>
          </Form>
        </SheetDescription>
        <SheetFooter>
          <Button variant="outline" onClick={() => { form.reset(); onClear() }}>
            Limpiar filtros
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
