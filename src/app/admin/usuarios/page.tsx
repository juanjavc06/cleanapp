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

const users = [
  { id: 1, name: "Juan Perez", email: "juan@example.com" },
  { id: 2, name: "Maria Gomez", email: "maria@example.com" },
]

export default function UsuariosPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Usuarios</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.name}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell className="text-right space-x-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      Editar
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Editar usuario</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                      <Input placeholder="Nombre" defaultValue={u.name} />
                      <Input placeholder="Email" defaultValue={u.email} />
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
