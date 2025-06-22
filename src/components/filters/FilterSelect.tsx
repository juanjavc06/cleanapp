"use client"

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select"
import type { FilterComponentProps } from "@/models/filter-definition"

interface Option<T> {
  label: string
  value: T
}

interface FilterSelectProps<T> extends FilterComponentProps<T> {
  options: Option<T>[]
  placeholder?: string
}

export function FilterSelect<T extends string | number | boolean>({
  value,
  onChange,
  options,
  placeholder,
}: FilterSelectProps<T>) {
  const handleChange = (val: string) => {
    let parsed: any = val
    if (typeof value === "boolean") parsed = val === "true"
    else if (typeof value === "number") parsed = Number(val)
    onChange(parsed as T)
  }
  return (
    <Select value={String(value)} onValueChange={handleChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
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
