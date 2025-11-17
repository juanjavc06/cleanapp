import { fetcher } from '@/lib/fetcher';

export async function getDefaultView(projectId: string) {
  if (!projectId) throw new Error('projectId is required');
  return fetcher(`/views/default/${projectId}`);
}



export async function getDefaultViewServer(projectId: string) {
  if (!projectId) return null;

  const base = process.env.NEXT_PUBLIC_API_URL || '';
  const res = await fetch(`${base}/views/default/${projectId}`, {
    // Ensure fresh data for now; adjust caching as needed
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
    },
    // credentials include only matters if same-origin cookies; kept off by default here
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data as any)?.message || 'Error fetching default view');
  }
  return data;
}
