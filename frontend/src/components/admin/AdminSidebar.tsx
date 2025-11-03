"use client"

import Link from "next/link"
import { useState } from "react"
import { Users, Shield, Folder, ChevronLeft, ChevronRight, List } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false)

  function NavItem({
    href,
    label,
    Icon,
  }: {
    href: string
    label: string
    Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  }) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={href}
            className="flex items-center gap-2 p-2 rounded hover:bg-muted"
          >
            <Icon className="size-4" />
            {!collapsed && <span>{label}</span>}
          </Link>
        </TooltipTrigger>
        {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
      </Tooltip>
    )
  }

  return (
    <aside
      className={`${collapsed ? "w-16" : "w-60"} border-r min-h-screen p-4 transition-all `}
      style={{ backgroundColor: "#F7F7F7"}}
    >
      <div className="flex justify-end mb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed((c) => !c)}
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </Button>
      </div>
      <nav className="space-y-2">
        <NavItem href="/admin/usuarios" label="Usuarios" Icon={Users} />
        <NavItem href="/admin/roles" label="Roles" Icon={Shield} />
        <NavItem href="/admin/projects" label="Projectos" Icon={Folder} />
        <NavItem href="/admin/prospects" label="Prospectos" Icon={List} />
      </nav>
    </aside>
  )
}
