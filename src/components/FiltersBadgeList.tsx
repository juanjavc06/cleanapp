import { FilterSortControl } from "@/hooks/use-pagination-filters-sort"
import { FiArrowDown, FiArrowUp, FiX } from "react-icons/fi"

// Componente separado para renderizar el valor del sort
function RenderSortValue({ value }: { value: any }) {
  if (value === "desc" || value === -1) {
    return (
      <>
        <FiArrowDown className="inline" /> Descendente
      </>
    )
  }

  if (value === "asc" || value === 1) {
    return (
      <>
        <FiArrowUp className="inline" /> Ascendente
      </>
    )
  }

  return <>{String(value)}</>
}

export const FilterSortBadgeList = ({
  controls,
  onRemove,
}: {
  controls: FilterSortControl[]
  onRemove: (key: string, type: "filter" | "sort") => void
}) => {
  return (
    <div className="flex flex-wrap gap-2 my-2">
      {controls.map((c) => (
        <span
          key={`${c.type}-${c.key}`}
          className="px-2 py-1 text-sm rounded-full bg-gray-200 dark:bg-gray-700 flex items-center gap-1"
        >
          <span>
            {c.label}:{" "}
            {c.type === "sort" ? (
              <RenderSortValue value={c.value} />
            ) : (
              String(c.value)
            )}
          </span>
          <button onClick={() => onRemove(c.key, c.type)}>
            <FiX />
          </button>
        </span>
      ))}
    </div>
  )
}
