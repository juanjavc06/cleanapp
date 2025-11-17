"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
} from "@/components/ui/menubar"

function UserMenu() {
  
  const { theme, setTheme } = useTheme()
  
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])
  const value = theme ?? "system"

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Usuario</MenubarTrigger>
        <MenubarContent>
          <MenubarItem /* sin función */>Configuración del Usuario</MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Tema</MenubarSubTrigger>
            <MenubarSubContent>
              {mounted ? (
                <MenubarRadioGroup value={value} onValueChange={(v) => setTheme(v)}>
                  <MenubarRadioItem value="system">Sistema</MenubarRadioItem>
                  <MenubarRadioItem value="light">White</MenubarRadioItem>
                  <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
                </MenubarRadioGroup>
              ) : (
                <MenubarRadioGroup value="system">
                  <MenubarRadioItem value="system">Sistema</MenubarRadioItem>
                  <MenubarRadioItem value="light">White</MenubarRadioItem>
                  <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
                </MenubarRadioGroup>
              )}
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

export default function AdminNavbar() {
  return (
    <header className="h-14 border-b px-4 flex items-center justify-between bg-background">
      <Input placeholder="Buscar..." className="max-w-sm" />
      <div className="flex items-center gap-3">
        <UserMenu />
        <span className="text-sm">Usuario</span>
        <Avatar>
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
