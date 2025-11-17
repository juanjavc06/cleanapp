import { getProjects } from "@/features/projects/services/project.service";
import type { PaginationMeta } from "@/models/pagination";

export const projectsController = {
  async list(meta: PaginationMeta) {
    return getProjects(meta);
  },

  selectProject(
    id: string,
    deps: {
      setCookie: (...args: any[]) => any;
      router: { push: (href: string) => void };
      pathname: string;
      searchParams: URLSearchParams | any;
    }
  ) {
    try {
      deps.setCookie("lc_project", id, { path: "/", maxAge: 60 * 60 * 24 * 30 });
    } catch {}
    const params = new URLSearchParams(deps.searchParams as any);
    if (id) params.set("project", id);
    else params.delete("project");
    deps.router.push(`${deps.pathname}?${params.toString()}`);
  },

  getStoredProjectId(cookies: Record<string, any>): string | undefined {
    return cookies?.lc_project as string | undefined;
  },
};
