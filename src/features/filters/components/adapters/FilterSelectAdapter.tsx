// /features/filters/components/adapters/FilterSelectAdapter.tsx

import { FilterComponentProps } from "@/features/filters/models/filter-definition"
import { Select } from "@/components/ui/select"
import { SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Option {
  label: string
  value: string | number | boolean
}

export function FilterSelectAdapter<T extends string | number | boolean>({
  value,
  onChange,
  options,
}: FilterComponentProps<T> & { options: Option[] }) {
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger>
        <SelectValue placeholder="Seleccione" />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={String(o.value)} value={String(o.value)}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
