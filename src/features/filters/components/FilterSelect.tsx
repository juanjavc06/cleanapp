"use client"

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select"
import type { FilterComponentProps, FilterValue } from "@/features/filters/models/filter-definition"


interface Option<T> extends FilterValue<T> {}

interface FilterSelectProps<T> extends FilterComponentProps<T> {
  options: Option<T>[]
  placeholder?: string
  allowClear?: boolean
}

export function FilterSelect<T extends string | number | boolean | undefined>({
  value,
  onChange,
  options,
  placeholder,
  allowClear = false,
}: FilterSelectProps<T>) {

  const handleChange = (val?: string) => {
    let parsed: any = val
    if (typeof value === "boolean") parsed = val === "true"
    else if (typeof value === "number") parsed = Number(val)
    const opt = options.find((o) => String(o.value) === val)
    onChange({ value: parsed as T, labelName: opt?.labelName ?? String(parsed) })
  }
  return (
    <Select
      value={value !== undefined ? String(value) : undefined}
      onValueChange={handleChange}
    >
      <SelectTrigger
        className="w-full"
        allowClear={allowClear && value !== undefined}
        onClear={() => handleChange(undefined)}
      >
        <SelectValue placeholder={placeholder} />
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
