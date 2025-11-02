import { useState, useCallback } from "react"
import type { Pagination } from "@/models/pagination"


export function usePagination<T>(
  initialPage = 1,
  initialLimit = 10
) {
  const [pagination, setPagination] = useState<Pagination<T>>({
    data: [],
    meta: {
      page: initialPage,
      limit: initialLimit,
      filters: {},
      sorts: [],
    },
  })

  //Metodo solo para actualizar la metadata de la paginación
  const updateMetaData = useCallback((updates: Partial<Pagination<T>["meta"]>) => {
    setPagination((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        ...updates,
      },
    }))
  }, [])

  const setFilter = useCallback((key: string, value: any) => {
    setPagination((prev) => {
      const filters = { ...prev.meta.filters }

      if (value === undefined) {
        delete filters[key]
      } else {
        filters[key] = value
      }

      return {
        ...prev,
        meta: {
          ...prev.meta,
          page: 1,
          filters,
        },
      }
    })
  }, [])

  const removeFilter = useCallback((key: string) => {
    setFilter(key, undefined)
  }, [setFilter])

  const setSort = useCallback((key: string, direction: 1 | -1 | undefined) => {
    setPagination((prev) => {


      let newSorts = prev.meta.sorts?.filter((s) => !s.hasOwnProperty(key))

      if (direction !== undefined) {
        newSorts?.push({ [key]: direction })
      }

      return {
        ...prev,
        meta: {
          ...prev.meta,
          page: 1,
          sorts: newSorts,
        },
      }
    })
  }, [])

  const removeSort = useCallback((key: string) => {
    setSort(key, undefined)
  }, [setSort])

  return {
    pagination,
    setPagination,
    updateMetaData,

    setFilter,
    removeFilter,

    setSort,
    removeSort,
  }
}
