"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { useMemo } from "react";

export type TreeNode = {
  title: string;
  value: string;
  children?: TreeNode[];
};

interface TreeProps {
  treeData: TreeNode[];
  value: string[];
  onChange: (value: string[]) => void;
}

export const Tree = ({ treeData, value, onChange }: TreeProps) => {
  const getAllValues = (nodes: TreeNode[]): string[] =>
    nodes.flatMap((node) =>
      node.children ? [node.value, ...getAllValues(node.children)] : [node.value]
    );

  const isChecked = (node: TreeNode): boolean => {
    const allValues = node.children ? getAllValues([node]) : [node.value];
    return allValues.every((v) => value.includes(v));
  };

  const isIndeterminate = (node: TreeNode): boolean => {
    const allValues = node.children ? getAllValues([node]) : [];
    return (
      allValues.length > 0 &&
      allValues.some((v) => value.includes(v)) &&
      !allValues.every((v) => value.includes(v))
    );
  };

  const toggleNode = (node: TreeNode) => {
    const allValues = getAllValues([node]);
    const allSelected = allValues.every((v) => value.includes(v));

    const newValue = allSelected
      ? value.filter((v) => !allValues.includes(v))
      : [...new Set([...value, ...allValues])];

    onChange(newValue);
  };

  const renderTree = (nodes: TreeNode[]) => (
    <ul className="ml-2">
      {nodes.map((node) => (
        <li key={node.value} className="py-1">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={isChecked(node)}
              indeterminate={isIndeterminate(node)}
              onCheckedChange={() => toggleNode(node)}
            />
            <span>{node.title}</span>
          </div>
          {node.children && renderTree(node.children)}
        </li>
      ))}
    </ul>
  );

  return <div>{renderTree(treeData)}</div>;
};
