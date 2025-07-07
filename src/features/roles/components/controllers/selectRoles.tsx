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
import { FiPlus, FiMoreVertical } from "react-icons/fi"
import { getRoles } from "@/features/roles/services/role.service"
import type { Role } from "@/features/roles/models/role.model"
import { usePaginationFiltersSort } from "@/hooks/use-pagination-filters-sort"

interface SelectRolProps {
  value?: string
  onChange: (value: string) => void
  onAddRole?: () => void
  onOptionClick?: (action: string, roleId?: string) => void
}

export function SelectRol({
  value,
  onChange,
  onAddRole,
  onOptionClick,
}: SelectRolProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)

  const { pagination, setPagination } = usePaginationFiltersSort<Role>()

  useEffect(() => {
    loadRoles()
  }, [])

  const loadRoles = async () => {
    try {
      setLoading(true)
      const data = await getRoles(pagination.meta)
      setPagination({ ...pagination, data: data.data })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const selectedRole = pagination.data.find((r) => r._id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={"w-full justify-between "}
        >
          {selectedRole?.name ?? <div className="opacity-20">Administrador General</div>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="p-0" align="start" style={{ width: 'var(--radix-popover-trigger-width)' }}
        >
        <Command>
          <CommandInput
            placeholder="Buscar rol..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>No se encontraron roles.</CommandEmpty>
            {pagination.data
              .filter((rol) =>
                rol.name.toLowerCase().includes(search.toLowerCase())
              )
              .map((rol) => (
                <CommandItem
                  key={rol._id}
                  onSelect={() => {
                    onChange(rol._id)
                    setOpen(false)
                  }}
                  className="flex justify-between items-center"
                >
                  <span>{rol.name}</span>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation()
                      onOptionClick?.("edit", rol._id)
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
                onAddRole?.()
              }}
            >
              <FiPlus className="h-4 w-4" />
              Agregar rol
            </Button>
          </div>
        </Command>
      </PopoverContent>
      
    </Popover>
  )
}
