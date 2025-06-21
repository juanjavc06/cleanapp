"use client";
import { useState, useMemo } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Tree, TreeNode } from "./tree";
import { cn } from "@/lib/utils";

interface TreeSelectProps {
  treeData: TreeNode[];
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const TreeSelect = ({
  treeData,
  value = [],
  onChange,
  placeholder = "Selecciona una opción",
  disabled,
  className,
}: TreeSelectProps) => {
  const [open, setOpen] = useState(false);

  const displayText = useMemo(() => {
    if (!value.length) return placeholder;
    return value.join(", ");
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn("w-full justify-start", className)}
        >
          {displayText}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] max-h-[300px] overflow-auto">
        <Tree treeData={treeData} value={value} onChange={onChange || (() => {})} />
      </PopoverContent>
    </Popover>
  );
};
