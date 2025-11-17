"use client";
import { useEffect, useState } from 'react';
import SchemaTable from '@/features/schema/components/SchemaTable/index';
import type { EntitySchema } from '@/features/schema/models/schema.model';
import LeadsHeader from '@/features/leads/components/LeadsHeader';
import LeadsQuickFilters from '@/features/leads/components/LeadsQuickFilters';
import { getDefaultView } from '@/features/leads/services/leads.service';

export interface LeadsClientProps {
  projectId?: string | null;
  cookieProjectId?: string | null;
}

const schema: EntitySchema = {
  entity: 'lead',
  version: 1,
  displayName: 'Leads',
  fields: [
    // Sample schema fields; replace with dynamic mapping from view when available
  ]
};

const items: any[] = [];

export default function LeadsClient({ projectId, cookieProjectId }: LeadsClientProps) {
  const [view, setView] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {   
      if (!projectId) return;
      try {
        const v = await getDefaultView(projectId);
        if (!ignore) setView(v);
      } catch (e: any) {
        if (!ignore) setError(e?.message || 'Error fetching default view');
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [projectId]);

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="text-xs text-muted-foreground">cookie lc_project: {cookieProjectId ?? '(none)'}</div>
      <LeadsHeader count={items.length} />
      <LeadsQuickFilters />
      {projectId && (
        <pre className="text-xs bg-muted p-3 rounded border overflow-auto">
          {error ? `Error: ${error}` : JSON.stringify(view, null, 2)}
        </pre>
      )}
      <div className="rounded-md border">
        <SchemaTable schema={schema} items={items} />
      </div>
    </div>
  );
}
