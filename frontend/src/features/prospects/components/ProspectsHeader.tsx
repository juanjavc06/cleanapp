"use client"

import { Button } from "@/components/ui/button"
import { ChevronDown, MoreHorizontal, Upload, Download, Plus } from "lucide-react"

export default function ProspectsHeader() {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Prospectos</h1>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">100 registros</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="destructive" size="sm" className="gap-2"><MoreHorizontal className="h-4 w-4" /> Acciones</Button>
        <Button variant="destructive" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Importar</Button>
        <Button variant="destructive" size="sm" className="gap-2"><Download className="h-4 w-4" /> Exportar</Button>
        <Button variant="destructive" size="sm" className="gap-2"><Plus className="h-4 w-4" /> Crear un Contacto</Button>
      </div>
    </div>
  )
}
