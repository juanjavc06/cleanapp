import { fetcher } from "@/lib/fetcher";
import type { PaginatedResult, Field } from "../models/field.model";

export async function getFieldsPaginated(params: { limit?: number; page?: number; filters?: Record<string, any> }) {
  return fetcher<PaginatedResult<Field>>(`/fields`, {
    method: "POST",
    body: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      filters: params.filters ?? {},
    },
  });
}
