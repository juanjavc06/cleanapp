import { Pagination } from "@/models/pagination"
import { useState, useCallback } from "react"

type ControlType = "filter" | "sort"

export interface FilterSortControl {
  key: string
  label: string
  value: any
  type: ControlType
}

interface UsePaginationFiltersSortOptions {
  initialPage?: number
  initialLimit?: number
}

type SortEntry = Record<string, 1 | -1>

export function usePaginationFiltersSort<T>({
  initialPage = 1,
  initialLimit = 10,
}: UsePaginationFiltersSortOptions = {}) {
  const [valueUpdated, setValueUpdated] = useState(false)

  const [pagination, setPaginationState] = useState<Pagination<T>>({
    data: [],
    meta: {
      page: initialPage,
      limit: initialLimit,
      sorts: [],
      filters: {},
    },
  })

  const [controls, setControls] = useState<FilterSortControl[]>([])

  const toggleUpdate = () => setValueUpdated((prev) => !prev)

  const setFilter = useCallback((key: string, value: any, label?: string, _toggleUpdate = true) => {
    if (value === undefined) {
      setPaginationState((prev) => {
        const newFilters = { ...(prev.meta.filters || {}) }
        delete newFilters[key]
        return {
          ...prev,
          meta: {
            ...prev.meta,
            page: 1,
            filters: newFilters,
          },
        }
      })
      setControls((prev) => prev.filter((c) => !(c.key === key && c.type === "filter")))

      if (_toggleUpdate) toggleUpdate()
      return
    }

    setPaginationState((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        page: 1,
        filters: { ...prev.meta.filters, [key]: value },
      },
    }))

    setControls((prev) => [
      ...prev.filter((c) => !(c.key === key && c.type === "filter")),
      { key, label: label ?? key, value, type: "filter" },
    ])

    if (_toggleUpdate) toggleUpdate()
  }, [])

  const setSort = useCallback((key: string, direction: 1 | -1 | undefined, label?: string) => {
    setPaginationState((prevPag) => {
      let newSorts: SortEntry[] = [...(prevPag.meta.sorts || [])]

      newSorts = newSorts.filter((s) => !s.hasOwnProperty(key))

      if (direction !== undefined) newSorts.push({ [key]: direction })

      return {
        ...prevPag,
        meta: {
          ...prevPag.meta,
          page: 1,
          sorts: newSorts,
        },
      }
    })

    setControls((prev) => {
      const withoutCurrentSort = prev.filter((c) => c.type !== "sort" || c.key !== key)
      if (direction === undefined) return withoutCurrentSort
      return [
        ...withoutCurrentSort,
        { key, label: label ?? key, value: direction, type: "sort" },
      ]
    })

    toggleUpdate()
  }, [])

  const removeControl = useCallback((key: string, type: ControlType) => {
    setPaginationState((prev) => {
      const newFilters = { ...(prev.meta.filters || {}) }
      let newSorts: SortEntry[] = [...(prev.meta.sorts || [])]

      if (type === "filter") delete newFilters[key]
      if (type === "sort") newSorts = newSorts.filter((s) => !s.hasOwnProperty(key))

      return {
        ...prev,
        meta: {
          ...prev.meta,
          filters: newFilters,
          sorts: newSorts,
        },
      }
    })

    setControls((prev) => prev.filter((c) => !(c.key === key && c.type === type)))
    toggleUpdate()
  }, [])


  const setPagination = (updates: Partial<Pagination<T>["meta"]>) => {
    setPaginationState((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        ...updates,
      },
    }))
  };


  const updatePagination = useCallback((updates: Partial<Pagination<T>["meta"]>) => {
    setPagination(updates);
    toggleUpdate()
  }, [])




  return {
    pagination,
    controls,
    valueUpdated,
    setPaginationState,
    setPagination,
    setFilter,
    setSort,
    removeControl,
    updatePagination,
  }
}