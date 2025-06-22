"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { FilterComponentProps } from "@/models/filter-definition"

interface FilterCheckboxProps extends FilterComponentProps<boolean> {
  label: string
}

export function FilterCheckbox({ value, onChange, label }: FilterCheckboxProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        id={label}
        checked={value ?? false}
        onCheckedChange={(checked) => onChange(Boolean(checked))}
      />
      <Label htmlFor={label}>{label}</Label>
    </div>
  )
}
