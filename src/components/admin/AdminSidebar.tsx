import Link from "next/link"

export default function AdminSidebar() {
  return (
    <aside className="w-60 border-r min-h-screen p-4">
      <nav className="space-y-2">
        <Link href="/admin/usuarios" className="block p-2 rounded hover:bg-muted">
          Usuarios
        </Link>
        <Link href="/admin/roles" className="block p-2 rounded hover:bg-muted">
          Roles
        </Link>
      </nav>
    </aside>
  )
}
