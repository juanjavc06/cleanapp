import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function LeadsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieProjectId = (await cookies()).get('lc_project')?.value ?? null
  if (!cookieProjectId) {
    redirect('/admin/projects/cards')
  }
  return <>{children}</>
}
