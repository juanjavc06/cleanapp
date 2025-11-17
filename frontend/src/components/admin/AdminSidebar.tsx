"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Users, Shield, Folder, ChevronLeft, ChevronRight, List, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { projectsController } from "@/features/projects/controllers/projects.controller"
import type { Project } from "@/features/projects/models/project.model"
// import { useProject } from "@/features/projects/providers/project.provider"

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [prospectsOpen, setProspectsOpen] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const searchParams = useSearchParams()
  // const { currentProjectId, setProject } = useProject()

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const res = await projectsController.list({ page: 1, perPage: 20 } as any)
        if (!ignore) setProjects(res.data || [])
      } catch (_) {}
    }
    load()
    return () => { ignore = true }
  }, [])

  function selectProject(id: string) {
    // setProject(id)
  }

  // If no project in URL, initialize it from cookie
  // useEffect(() => {
    // ProjectProvider handles initialization from URL/cookie.
    // This effect remains for future side-effects if needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [currentProjectId])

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
      className={`${collapsed ? "w-16" : "w-60"} min-h-screen p-4 transition-all bg-sidebar text-sidebar-foreground border-r border-sidebar-border`}
    >
      <div className="flex items-center justify-between mb-4 gap-2">
        {!collapsed && (
          <div className="flex -space-x-2 overflow-hidden">
            {projects.map((p) => (
              <button
                key={p._id}
                onClick={() => selectProject(p._id)}
                className={`
                  border rounded-full 
                  `}
                  // ${currentProjectId === p._id ? 'ring-2 ring-primary' : 'opacity-80 hover:opacity-100'}

                title={p.name}
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={p.image || ''} alt={p.name} />
                  <AvatarFallback>{p.name?.slice(0,2)?.toUpperCase()}</AvatarFallback>
                </Avatar>
              </button>
            ))}
          </div>
        )}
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
        {/* Leads submenu */}
        <div className="space-y-1">
          <button
            onClick={() => !collapsed && setProspectsOpen((v) => !v)}
            className="flex w-full items-center gap-2 p-2 rounded hover:bg-muted"
          >
            <List className="size-4" />
            {!collapsed && <span className="flex-1 text-left">Leads</span>}
            {!collapsed && (
              <ChevronDown
                className={`size-4 transition-transform ${prospectsOpen ? "rotate-180" : "rotate-0"}`}
              />
            )}
          </button>
          {/* Children hidden when collapsed */}
          {!collapsed && prospectsOpen && (
            <div className="ml-6 flex flex-col gap-1">
              {/* <Link href="/admin/leads" className="flex items-center gap-2 p-2 rounded hover:bg-muted">
                <span>Lista</span>
              </Link> */}
              {/* <Link href="/admin/leads/details" className="flex items-center gap-2 p-2 rounded hover:bg-muted">
                <span>Detalles</span>
              </Link> */}
              <Link href="/admin/leads" className="flex items-center gap-2 p-2 rounded hover:bg-muted">
                <span>Leads</span>
              </Link>
              <Link href="/admin/leads/board" className="flex items-center gap-2 p-2 rounded hover:bg-muted">
                <span>Board</span>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </aside>
  )
}
