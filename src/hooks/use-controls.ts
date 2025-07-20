import { ReactNode, useCallback, useState } from "react"

export type ControlType = "filter" | "sort"

export interface FilterSortControl {
  key: string
  label: string
  value: any, 
//   component: ReactNode,
  type: ControlType
}

interface UseControlsOptions {
  onFilterChange?: (key: string, value: any) => void
  onSortChange?: (key: string, direction: 1 | -1 | undefined) => void
}

export function useControls({ onFilterChange, onSortChange }: UseControlsOptions = {}) {

  const [controls, setControls] = useState<FilterSortControl[]>([])

  const setFilter = useCallback((key: string, value: any, label?: string) => {
    setControls((prev) => [
      ...prev.filter((c) => !(c.key === key && c.type === "filter")),
      ...(value !== undefined ? [{ key, label: label ?? key, value, type: "filter" as ControlType }] : []),
    ])

    onFilterChange?.(key, value)
  }, [onFilterChange])

  const setSort = useCallback((key: string, direction: 1 | -1 | undefined, label?: string) => {
    setControls((prev) => {
      const filtered = prev.filter((c) => !(c.key === key && c.type === "sort"))
      return direction === undefined
        ? filtered
        : [...filtered, { key, label: label ?? key, value: direction, type: "sort" }]
    })

    onSortChange?.(key, direction)
  }, [onSortChange])

  const removeControl = useCallback((key: string, type: ControlType) => {
    setControls((prev) => prev.filter((c) => !(c.key === key && c.type === type)))

    if (type === "filter") onFilterChange?.(key, undefined)
    if (type === "sort") onSortChange?.(key, undefined)
  }, [onFilterChange, onSortChange])

  return {
    controls,
    setFilter,
    setSort,
    removeControl,
  }
}
