"use client";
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
import { Tree } from "@/components/ui/tree"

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
                      <Tree 
                      
                        treeData={[
                          {
                            title: "Padre 1",
                            value: "1",
                            children: [
                              { title: "Hijo 1-1", value: "1-1" },
                              { title: "Hijo 1-2", value: "1-2" },
                            ],
                          },
                          {
                            title: "Padre 2",
                            value: "2",
                            children: [
                              { title: "Hijo 2-1", value: "2-1" },
                              { title: "Hijo 2-2", value: "2-2" },
                            ],
                          },
                        ]} value={[]} onChange={function (value: string[]): void {
                          throw new Error("Function not implemented.")
                        } } />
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
