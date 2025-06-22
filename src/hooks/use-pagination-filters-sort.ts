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

  const [pagination, setPagination] = useState<Pagination<T>>({
    data: [],
    meta: {
      page: initialPage,
      limit: initialLimit,
      sorts: [], // ahora es un arreglo
      filters: {},
    },
  })

  const [controls, setControls] = useState<FilterSortControl[]>([])

  const toggleUpdate = () => setValueUpdated((prev) => !prev)

  const setFilter = useCallback((key: string, value: any, label?: string) => {
    if (value === undefined) {
      setPagination((prev) => {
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

      setControls((prev) =>
        prev.filter((c) => !(c.key === key && c.type === "filter"))
      )

      toggleUpdate()
      return
    }

    setPagination((prev) => ({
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

    toggleUpdate()
  }, [])


  const setSort = useCallback((key: string, direction: 1 | -1 | undefined, label?: string) => {
    setPagination((prevPag) => {
      let newSorts: SortEntry[] = [...(prevPag.meta.sorts || [])]

      // elimina si es undefined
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
    setPagination((prev) => {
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

  const changePage = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      meta: { ...prev.meta, page },
    }))
    toggleUpdate()
  }

  const changeLimit = (limit: number) => {
    setPagination((prev) => ({
      ...prev,
      meta: { ...prev.meta, limit, page: 1 },
    }))
    toggleUpdate()
  }

  return {
    pagination,
    setPagination,
    controls,
    setFilter,
    setSort,
    removeControl,
    changePage,
    changeLimit,
    valueUpdated,
  }
}
