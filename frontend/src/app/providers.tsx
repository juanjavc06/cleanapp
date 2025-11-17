"use client";

import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/features/auth/providers/auth.provider";
import { ProjectProvider } from "@/features/projects/providers/project.provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        {/* <ProjectProvider> */}
            {children}
        {/* </ProjectProvider> */}
      </AuthProvider>
    </ThemeProvider>
  );
}
