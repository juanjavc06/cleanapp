import LeadsClient from '@/features/leads/components/LeadsClient';
import { cookies } from 'next/headers';

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: { project?: string };
}) {
  const projectId = searchParams?.project ?? null;
  
  
  const cookieProjectId = (await cookies()).get('lc_project')?.value ?? null;

  
  console.log(' - - - - -  - - - - -  - - - - -  - - - - -  - - - - -  - - - - - ')
  console.log(' - - - - -  - - - - -  - - - - -  - - - - -  - - - - -  - - - - - ')
  console.log(' - - - - -  - - - - -  - - - - -  - - - - -  - - - - -  - - - - - ')
  console.log(' - - - - -  - - - - -  - - - - -  - - - - -  - - - - -  - - - - - ')
  console.log({projectId, cookieProjectId})
  return <LeadsClient projectId={projectId} cookieProjectId={cookieProjectId} />;
}
