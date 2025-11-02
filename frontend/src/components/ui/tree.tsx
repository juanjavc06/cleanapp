"use client"
import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { ChevronRight, ChevronDown } from "lucide-react"

export type TreeNode = {
  key: string
  value: string
  title: string
  name: string
  description: string
  children?: TreeNode[]
}

interface TreeProps {
  treeData: TreeNode[]
  value: string[]
  onChange: (value: string[]) => void
  className?: string
}

export const Tree = ({ treeData, value, onChange, className }: TreeProps) => {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({})

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const getAllValues = (nodes: TreeNode[]): string[] =>
    nodes.flatMap((node) =>
      node.children ? [node.value, ...getAllValues(node.children)] : [node.value]
    )

  const isChecked = (node: TreeNode): boolean => {
    const allValues = getAllValues([node])
    return allValues.every((v) => value.includes(v))
  }

  const isIndeterminate = (node: TreeNode): boolean => {
    const allValues = getAllValues([node])
    return (
      allValues.length > 0 &&
      allValues.some((v) => value.includes(v)) &&
      !allValues.every((v) => value.includes(v))
    )
  }

  const toggleNode = (node: TreeNode) => {
    const allValues = getAllValues([node])
    const allSelected = allValues.every((v) => value.includes(v))

    const newValue = allSelected
      ? value.filter((v) => !allValues.includes(v))
      : [...new Set([...value, ...allValues])]

    onChange(newValue)
  }

  const renderTree = (nodes: TreeNode[]) => (
    <ul className="ml-2">
      {nodes.map((node) => {
        const isExpanded = expandedKeys[node.key] ?? true
        const hasChildren = !!node.children?.length

        return (
          <li key={node.value} className="py-1">
            <div className="flex items-center gap-2">
              {hasChildren ? (
                <button
                  type="button"
                  className="p-0 m-0 mr-1 text-muted-foreground hover:text-foreground"
                  onClick={() => toggleExpand(node.key)}
                >
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
              ) : (
                <span className="w-4" />
              )}

              <Checkbox
                checked={isChecked(node)}
                indeterminate={isIndeterminate(node)}
                onCheckedChange={() => toggleNode(node)}
              />
              <span>{node.title}</span>
            </div>

            {hasChildren && isExpanded && renderTree(node.children!)}
          </li>
        )
      })}
    </ul>
  )

  return <div className={cn("tree-container", className)}>{renderTree(treeData)}</div>
}
