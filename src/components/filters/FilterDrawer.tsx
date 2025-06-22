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
import type { FilterDefinition } from "@/models/filter-definition"

interface FilterDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: FilterDefinition[]
  onChange: (key: string, value: any) => void
  onClear: () => void
  title?: string
  side?: "left" | "right"
}

export function FilterDrawer({
  open,
  onOpenChange,
  filters,
  onChange,
  onClear,
  title = "Filtros",
  side = "right",
}: FilterDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={side} className="flex flex-col gap-4 w-72 sm:w-80">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <SheetDescription>
          <div className="flex-1 overflow-y-auto space-y-4">
            {filters.map((f) => {
              const Component = f.Component
              return (
                <div key={f.key} className="space-y-2">
                  <Component
                    value={f.value}
                    onChange={(val) => onChange(f.key, val)}
                  />
                </div>
              )
            })}
          </div>
        </SheetDescription>
        <SheetFooter>
          <Button variant="outline" onClick={onClear}>
            Limpiar filtros
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
