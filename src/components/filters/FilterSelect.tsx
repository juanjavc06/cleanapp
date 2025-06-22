"use client"

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select"
import type { FilterComponentProps } from "@/models/filter-definition"
import * as SelectPrimitive from "@radix-ui/react-select"
import { ChevronDownIcon } from "lucide-react";

import { IoClose } from "react-icons/io5";
interface Option<T> {
  label: string
  value: T
}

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
    onChange(parsed as T)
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
        <SelectPrimitive.Icon asChild>
          <ChevronDownIcon className="size-4 opacity-50" />
        </SelectPrimitive.Icon>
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
