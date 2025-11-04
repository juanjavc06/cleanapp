import { AccountsController } from "@/features/accounts/controllers/accounts.controller";
import { ViewsController } from "@/features/views/controllers/views.controller";
import LeadsTableClient from "@/features/leads/components/leads-table.client";


export default async function LeadsPage() {
  const vc = new ViewsController();
  const views = await vc.loadAll();
  const view = views[0] ?? { columns: [
    { key: "name", label: "Nombre" },
    { key: "phone", label: "Teléfono" },
  ] };

  const ac = new AccountsController();
  const { items, nextCursor } = await ac.loadInitial(20);

  return (
    <LeadsTableClient
      initialItems={items}
      initialNextCursor={nextCursor}
      initialColumns={view.columns ?? []}
    />
  );
}
