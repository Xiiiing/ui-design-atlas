import { ComponentPreview } from "@/archive/component-preview";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SkipToMain } from "@/components/skip-to-main";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { LayoutProvider } from "@/context/layout-provider";
import { SearchProvider } from "@/context/search-provider";
import { getCookie } from "@/lib/cookies";
import { cn } from "@/lib/utils";
import { Outlet } from "@tanstack/react-router";

type AuthenticatedLayoutProps = {
  children?: React.ReactNode;
};

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const componentId = new URLSearchParams(location.search).get("component");
  const defaultOpen = getCookie("atlas-shadcn-sidebar_state") !== "false";
  return (
    <SearchProvider>
      <LayoutProvider>
        <SidebarProvider defaultOpen={defaultOpen}>
          <SkipToMain />
          {(!componentId || componentId === "sidebar") && <AppSidebar />}
          <SidebarInset
            className={cn(
              // Set content container, so we can use container queries
              "@container/content",

              // If layout is fixed, set the height
              // to 100svh to prevent overflow
              "has-data-[layout=fixed]:h-svh",

              // If layout is fixed and sidebar is inset,
              // set the height to 100svh - spacing (total margins) to prevent overflow
              "peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]",
            )}
          >
            {componentId && componentId !== "sidebar" ? (
              <ComponentPreview id={componentId} />
            ) : componentId === "sidebar" ? (
              <div className="grid min-h-svh place-items-center">
                <SidebarTrigger
                  size="lg"
                  variant="outline"
                  className="min-h-11 w-auto [&>span]:not-sr-only"
                />
              </div>
            ) : (
              (children ?? <Outlet />)
            )}
          </SidebarInset>
        </SidebarProvider>
      </LayoutProvider>
    </SearchProvider>
  );
}
