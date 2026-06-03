import { AppSidebar } from "@/components/app-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardSearchProvider } from "@/components/dashboard-search-context";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen>
      <DashboardSearchProvider>
        <div className="flex min-h-svh w-full">
          <AppSidebar />
          <SidebarInset className="flex min-h-svh flex-1 flex-col bg-background">
            <DashboardHeader />
            <main className="flex-1 overflow-auto px-6 py-8 md:px-10 md:py-10">
              <div className="mx-auto max-w-7xl">{children}</div>
            </main>
          </SidebarInset>
        </div>
      </DashboardSearchProvider>
    </SidebarProvider>
  );
}
