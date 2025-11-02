"use client"

import { Select } from "@/components/select"
import type { FilterComponentProps } from "@/features/filters/models/filter-definition"
import type { Role } from "@/features/roles/models/role.model"
import { RoleSelectAdapter } from "@/features/roles/components/controllers/selectRoles"
import { getRoleById } from "@/features/roles/services/role.service"

export function FilterRole({ value, onChange }: FilterComponentProps<string>) {
  const handleChange = async (id: string) => {
    if (!id) {
      onChange({ value: undefined, labelName: "" })
      return
    }
    try {
      const role = await getRoleById(id)
      onChange({ value: id, labelName: role.name })
    } catch (e) {
      onChange({ value: id, labelName: id })
    }
  }

  return (
    <Select<Role>
      value={value}
      onChange={handleChange}
      adapter={RoleSelectAdapter}
    />
  )
}
