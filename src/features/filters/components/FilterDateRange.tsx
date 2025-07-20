"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import type { FilterComponentProps, FilterValue } from "@/features/filters/models/filter-definition"

export interface DateRange {
  from?: Date
  to?: Date
}

export function FilterDateRange({ value, onChange }: FilterComponentProps<DateRange>) {
  const [range, setRange] = useState<DateRange>(value || {})

  const handleSelect = (r?: DateRange) => {
    const newRange = r ?? {}
    setRange(newRange)

    const label = newRange.from
      ? newRange.to
        ? `${format(newRange.from, "dd/MM/yyyy")} - ${format(newRange.to, "dd/MM/yyyy")}`
        : format(newRange.from, "dd/MM/yyyy")
      : ""

    onChange({ value: newRange as DateRange, labelName: label })
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start">
          {range.from ? (
            range.to
              ? `${format(range.from, "dd/MM/yyyy")} - ${format(range.to!, "dd/MM/yyyy")}`
              : format(range.from, "dd/MM/yyyy")
          ) : (
            <span>Seleccionar rango</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          selected={range}
          onSelect={handleSelect}
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  )
}
