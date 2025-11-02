// role-select-adapter.ts
import { getRoleById, getRoles } from "@/features/roles/services/role.service"
import {Role} from "@/features/roles/models/role.model"
import  { SelectAdapter, Select } from "@/components/select"

export const RoleSelectAdapter: SelectAdapter<Role> = {
  fetchData: getRoles,
  fetchById: getRoleById,
  getLabel: (item) => item.name,
  getValue: (item) => item._id,
  placeholder: "Admin1",
  emptyText: "No se encontraron roles.",
  addText: "Agregar rol",
}

// export default RoleSelect = <Select<Role>
//   value={selectedId}
//   onChange={setSelectedId}
//   onAdd={() => abrirModal()}
//   onOptionClick={(action, id) => handleAction(action, id)}
//   adapter={RoleSelectAdapter}
// />