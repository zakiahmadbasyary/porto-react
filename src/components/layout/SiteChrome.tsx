"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NavigationProgress } from "@/components/ui/NavigationProgress";

interface SiteChromeProps {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function SiteChrome({ navbar, footer, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdminArea =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/admin-login";

  if (isAdminArea) {
    return <>{children}</>;
  }

  return (
    <>
      <NavigationProgress />
      {navbar}
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      {footer}
    </>
  );
}
