import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

const roles = [
  { id: 1, name: "Administrador" },
  { id: 2, name: "Usuario" },
]

export default function RolesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Roles</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((role) => (
            <TableRow key={role.id}>
              <TableCell>{role.name}</TableCell>
              <TableCell className="text-right space-x-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      Editar
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Editar rol</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                      <Input placeholder="Nombre" defaultValue={role.name} />
                      <Button>Guardar</Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button size="sm" variant="destructive">
                  Eliminar
                </Button>
              </TableCell>
            </TableRow>
          ))
        }
        </TableBody>
      </Table>
    </div>
  )
}
