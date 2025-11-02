"use client"

import { useState } from "react"
import { CirclePicker } from "react-color"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface ColorPickerPopoverProps {
  value?: string
  onChange: (color: string) => void
}

export function ColorPickerPopover({ value = "#000000", onChange }: ColorPickerPopoverProps) {
  const [open, setOpen] = useState(false)


  // console.log("value",value);
  return (
    <Popover open={open} onOpenChange={setOpen} >
      <PopoverTrigger asChild >
        <Avatar className="cursor-pointer border" style={{ background: `${value}`}}>
          {/* <AvatarFallback>U</AvatarFallback> */}
        </Avatar>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2">
        <CirclePicker
          color={value}
          onChangeComplete={(color) => {
            onChange(color.hex)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
