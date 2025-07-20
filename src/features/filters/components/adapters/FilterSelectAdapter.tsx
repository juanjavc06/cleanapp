// /features/filters/components/adapters/FilterSelectAdapter.tsx

import { FilterComponentProps, FilterValue } from "@/features/filters/models/filter-definition"
import { Select } from "@/components/ui/select"
import { SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Option extends FilterValue<string | number | boolean> {}

export function FilterSelectAdapter<T extends string | number | boolean>({
  value,
  onChange,
  options,
}: FilterComponentProps<T> & { options: Option[] }) {
  return (
    <Select value={String(value)} onValueChange={(v) => {
      const opt = options.find((o) => String(o.value) === v)
      onChange({ value: v as unknown as T, labelName: opt?.labelName ?? String(v) })
    }}>
      <SelectTrigger>
        <SelectValue placeholder="Seleccione" />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={String(o.value)} value={String(o.value)}>
            {o.labelName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
