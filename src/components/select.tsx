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

export interface SelectAdapter<T> {
    fetchData: (meta: PaginationMeta) => Promise<Pagination<T>>;
    getLabel: (item: T) => string;
    getValue: (item: T) => string;
    placeholder?: string;
    emptyText?: string;
    addText?: string;
}

export interface SelectProps<T> {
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
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)

    const { pagination, setPagination } = usePaginationFiltersSort<T>()

    useEffect(() => {
        loadItems()
    }, [])

    const loadItems = async () => {
        try {
            setLoading(true)
            const data = await adapter.fetchData(pagination.meta)
            setPagination({ ...pagination, data: data.data })
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const selected = pagination.data.find(
        (item) => adapter.getValue(item) === value
    )

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" className="w-full justify-between">
                    {selected
                        ? adapter.getLabel(selected)
                        : <div className="opacity-50">{adapter.placeholder ?? "Seleccionar..."}</div>}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0" align="start" style={{ width: 'var(--radix-popover-trigger-width)' }}>
                <Command>
                    <CommandInput
                        placeholder="Buscar..."
                        value={search}
                        onValueChange={setSearch}
                    />
                    <CommandList>
                        <CommandEmpty>{adapter.emptyText ?? "No se encontraron resultados."}</CommandEmpty>
                        {pagination.data
                            .filter((item) =>
                                adapter.getLabel(item).toLowerCase().includes(search.toLowerCase())
                            )
                            .map((item) => (
                                <CommandItem
                                    key={adapter.getValue(item)}
                                    onSelect={() => {
                                        onChange(adapter.getValue(item))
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
