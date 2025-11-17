"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useCookies } from "react-cookie";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { projectsController } from "@/features/projects/controllers/projects.controller";

interface ProjectContextValue {
  currentProjectId: string | null;
  setProject: (id: string) => void;
}

const ProjectContext = createContext<ProjectContextValue | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [cookies, setCookie] = useCookies(["lc_project"]);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const urlProject = searchParams.get("project") || "";
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  // Initialize from URL param or cookie
  useEffect(() => {
    if (urlProject) {
      setCurrentProjectId(urlProject);
      return;
    }
    const stored = projectsController.getStoredProjectId(cookies);
    if (stored) {
      // This will also sync URL and cookie consistently
      projectsController.selectProject(stored, { setCookie, router, pathname, searchParams });
      setCurrentProjectId(stored);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep state in sync when the URL project changes
  useEffect(() => {
    if (urlProject) setCurrentProjectId(urlProject);
  }, [urlProject]);

  const setProject = (id: string) => {
    projectsController.selectProject(id, { setCookie, router, pathname, searchParams });
    setCurrentProjectId(id);
  };

  const value = useMemo<ProjectContextValue>(() => ({ currentProjectId, setProject }), [currentProjectId]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error("useProject must be used within a ProjectProvider");
  return ctx;
}
