// /features/filters/components/FilterSortBadgeList.tsx

import { FilterSortControl } from "../hooks/use-controls"
import type { FilterDefinition, FilterValue } from "@/features/filters/models/filter-definition"
import { FiX } from "react-icons/fi"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export const FilterSortBadgeList = ({
  controls,
  onRemove,
  onChange,
}: {
  controls: FilterSortControl[]
  onRemove: (key: string, type: "filter" | "sort") => void
  onChange?: (filter: FilterDefinition) => void
}) => {
  return (
    <div className="flex flex-wrap gap-2 my-2">
      {controls.map((c) => (
        <Popover key={`${c.type}-${c.key}`}>
          <PopoverTrigger asChild>
            <span className="px-2 py-1 text-sm rounded-full bg-gray-200 dark:bg-gray-700 flex items-center gap-1 cursor-pointer">
              <span>
                {c.label}: {c.labelName ?? String(c.value)}
              </span>
              <button onClick={() => onRemove(c.key, c.type)}>
                <FiX />
              </button>
            </span>
          </PopoverTrigger>
          <PopoverContent className="w-80 z-10 card">
            {c.type === "filter" && c.definition && (
              <c.definition.component
                value={c.value}
                onChange={(val: FilterValue<any>) =>
                  onChange?.({ ...c.definition!, value: val.value, labelName: val.labelName })
                }
              />
            )}
            {c.type === "sort" && c.component && c.component()}
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}
