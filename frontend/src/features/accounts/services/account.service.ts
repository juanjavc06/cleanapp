import { fetcher } from "@/lib/fetcher";
import { AccountCursorPage } from "../models/account.model";

export async function getAccountsCursor(params: { limit?: number; after?: string | null; filters?: Record<string, any> }) {
  return fetcher<AccountCursorPage>(`/accounts/cursor`, {
    method: "POST",
    body: {
      limit: params.limit ?? 10,
      after: params.after ?? null,
      filters: params.filters ?? {},
    },
  });
}
