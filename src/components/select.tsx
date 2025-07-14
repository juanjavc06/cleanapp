// Select.tsx
"use client"

import { useEffect, useState } from "react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { FiMoreVertical, FiPlus } from "react-icons/fi"
import { usePaginationFiltersSort } from "@/hooks/use-pagination-filters-sort"
import { Pagination, PaginationMeta } from "@/models/pagination"

/* ---------- Adaptador ---------- */
export interface SelectAdapter<T> {
  fetchData: (meta: PaginationMeta) => Promise<Pagination<T>>
  fetchById: (id: string) => Promise<T | null>      // ⬅️ NUEVO
  getLabel: (item: T) => string
  getValue: (item: T) => string
  placeholder?: string
  emptyText?: string
  addText?: string
}

/* ---------- Props ---------- */
export interface SelectProps<T> {
  /** ID seleccionado – controlado por el padre */
  value?: string
  onChange: (value: string) => void
  onAdd?: () => void
  onOptionClick?: (action: string, id?: string) => void
  adapter: SelectAdapter<T>
}

export function Select<T>({
  value,
  onChange,
  onAdd,
  onOptionClick,
  adapter,
}: SelectProps<T>) {
  /* estado LOCAL */
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)

  /* listado paginado */
  const { pagination, setPagination } = usePaginationFiltersSort<T>()

  /* ítem seleccionado (objeto completo) */
  const [selectedItem, setSelectedItem] = useState<T | null>(null)

  /* ---------- Cargar lista inicial ---------- */
  useEffect(() => {
    loadItems()
  }, [])

  /* ---------- Sincronizar selectedItem cuando cambia `value` externo ---------- */
  useEffect(() => {
    if (!value) {
      setSelectedItem(null)
      return
    }

    // 1. ¿Ya lo tenemos en el listado?
    const existing = pagination.data.find((item) => adapter.getValue(item) === value)
    if (existing) {
      setSelectedItem(existing)
      return
    }

    // 2. Si no existe, consultarlo con fetchById
    adapter
      .fetchById(value)
      .then((item) => {
        if (item) {
          setSelectedItem(item)
        }
      })
      .catch(console.error)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])


  useEffect(() => {
    loadItems()
  }, [search, open])

  /* ---------- Métodos ---------- */
  const loadItems = async () => {
    try {
      setLoading(true)
      pagination.meta.search = search;
      const data = await adapter.fetchData(pagination.meta)
      setPagination({ ...pagination, data: data.data })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }


  /* ---------- Render ---------- */
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-full justify-between"
          disabled={loading}
        >
          {selectedItem ? (
            adapter.getLabel(selectedItem)
          ) : (
            <div className="opacity-50">
              {adapter.placeholder ?? "Seleccionar..."}
            </div>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="p-0"
        align="start"
        style={{ width: "var(--radix-popover-trigger-width)" }}
      >
        <Command
          // inputMode="text"
          shouldFilter={false}
          >
          <CommandInput
            
            placeholder="Buscar..."
            value={search}
            onValueChange={setSearch}
            // inputMode="text"
          />
          <CommandList>
            <CommandEmpty>
              {adapter.emptyText ?? "No se encontraron resultados."}
            </CommandEmpty>

            {pagination.data.map((item) => (
                <CommandItem
                  key={adapter.getValue(item)}
                  onSelect={() => {
                    const id = adapter.getValue(item)
                    onChange(id)            // <- sólo string
                    setSelectedItem(item)   // <- objeto completo local
                    setOpen(false)
                  }}
                  className="flex justify-between items-center"
                >
                  <span>{adapter.getLabel(item)}</span>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation()
                      onOptionClick?.("edit", adapter.getValue(item))
                    }}
                  >
                    <FiMoreVertical size={16} />
                  </button>
                </CommandItem>
              ))}
          </CommandList>

          <Separator className="my-1" />

          <div className="p-2">
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start text-sm gap-2"
              onClick={() => {
                setOpen(false)
                onAdd?.()
              }}
            >
              <FiPlus className="h-4 w-4" />
              {adapter.addText ?? "Agregar"}
            </Button>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
