"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Plus, SlidersHorizontal, Filter } from "lucide-react"

export default function ProspectsQuickFilters() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="destructive">Cancelado</Badge>
      <Badge className="bg-blue-600 text-white hover:bg-blue-700">En Venta</Badge>
      <Badge className="bg-emerald-600 text-white hover:bg-emerald-700">Vendido</Badge>
      <Badge className="bg-cyan-600 text-white hover:bg-cyan-700">En Proceso</Badge>
      <Separator orientation="vertical" className="mx-2 h-6" />
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <button className="hover:text-foreground">Origen</button>
        <button className="hover:text-foreground">Fecha de Creación</button>
        <button className="hover:text-foreground">Última Actividad</button>
        <button className="hover:text-foreground">Asignar a Vendedor</button>
        <button className="hover:text-foreground">Edición Múltiple</button>
        <button className="hover:text-foreground">Eliminar</button>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="icon"><Plus className="h-4 w-4" /></Button>
        <Button variant="outline" size="icon"><SlidersHorizontal className="h-4 w-4" /></Button>
        <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
      </div>
    </div>
  )
}
