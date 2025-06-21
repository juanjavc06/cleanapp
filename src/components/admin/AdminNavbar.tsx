"use client"

import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default function AdminNavbar() {
  return (
    <header className="h-14 border-b px-4 flex items-center justify-between bg-background">
      <Input placeholder="Buscar..." className="max-w-sm" />
      <div className="flex items-center gap-2">
        <span className="text-sm">Usuario</span>
        <Avatar>
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
