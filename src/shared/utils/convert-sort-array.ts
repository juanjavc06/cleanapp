import { SortOrder } from "mongoose"

export function convertSortArrayToTuples(
  sorts: Record<string, SortOrder>[]
): [string, 1 | -1][] {
  return sorts.flatMap((obj) => Object.entries(obj) as [string, 1 | -1][])
}


export function convertSortTuplesToArray(
  tuples: [string, 1 | -1][]
): Record<string, 1 | -1>[] {
  return tuples.map(([key, value]) => ({ [key]: value }))
}
