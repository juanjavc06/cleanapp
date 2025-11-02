// /features/filters/hooks/useControls.ts

import { ReactNode, useCallback, useState } from "react"
import type { FilterDefinition } from "@/features/filters/models/filter-definition"

export type ControlType = "filter" | "sort"

export interface FilterSortControl {
  key: string
  label: string
  value: any
  labelName?: string
  component?: () => ReactNode
  definition?: FilterDefinition
  type: ControlType
}

interface UseControlsOptions {
  onFilterChange?: (key: string, value: any) => void
  onSortChange?: (key: string, direction: 1 | -1 | undefined) => void
}

export function useControls({ onFilterChange, onSortChange }: UseControlsOptions = {}) {
  const [controls, setControls] = useState<FilterSortControl[]>([])

  const setFilterControl = useCallback(
    (filter: FilterDefinition) => {
      setControls((prev) => [
        ...prev.filter((c) => !(c.key === filter.key && c.type === "filter")),
        ...(filter.value !== undefined
          ? [
              {
                key: filter.key,
                label: filter.label ?? filter.key,
                value: filter.value,
                labelName: filter.labelName,
                type: "filter",
                definition: filter,
              },
            ]
          : []),
      ])

      onFilterChange?.(filter.key, filter.value)
    },
    [onFilterChange]
  )

  const setSort = useCallback((key: string, direction: 1 | -1 | undefined, component: ReactNode, label?: string, labelName?: string) => {
    setControls((prev) => {
      const filtered = prev.filter((c) => !(c.key === key && c.type === "sort"))
      return direction === undefined
        ? filtered
        : [...filtered, { key, label: label ?? key, value: direction, labelName, type: "sort", component }]
    })

    onSortChange?.(key, direction)
  }, [onSortChange])

  const removeControl = useCallback((key: string, type: ControlType) => {
    setControls((prev) => prev.filter((c) => !(c.key === key && c.type === type)))
    if (type === "filter") onFilterChange?.(key, undefined)
    if (type === "sort") onSortChange?.(key, undefined)
  }, [onFilterChange, onSortChange])

  return { controls, setFilterControl, setSort, removeControl }
}
