import { SortOrder } from "mongoose"

export function convertSortArrayToTuples(
  sorts: Record<string, SortOrder>[] | [string, SortOrder][] = []
): [string, 1 | -1][] {
  if (sorts.length === 0) return []
  if (Array.isArray(sorts[0])) {
    return sorts as [string, 1 | -1][]
  }
  return (sorts as Record<string, SortOrder>[]).flatMap((obj) =>
    Object.entries(obj) as [string, 1 | -1][]
  )
}


export function convertSortTuplesToArray(
  tuples: [string, 1 | -1][]
): Record<string, 1 | -1>[] {
  return tuples.map(([key, value]) => ({ [key]: value }))
}

export function prepareSortArgument(
  sorts?: Record<string, SortOrder>[] | [string, SortOrder][] | null
): string | { [key: string]: SortOrder } | [string, SortOrder][] | undefined {
  if (!sorts || sorts.length === 0) return undefined
  if (Array.isArray(sorts[0])) {
    return sorts as [string, SortOrder][]
  }
  return Object.assign({}, ...(sorts as Record<string, SortOrder>[]))
}
