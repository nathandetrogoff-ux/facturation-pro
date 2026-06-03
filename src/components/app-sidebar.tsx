"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  Receipt,
  Settings,
  Users,
  FileSpreadsheet,
  Sparkles,
  Wallet,
  Calculator,
  Paperclip,
  CalendarDays,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Tableau de bord", href: "/", icon: LayoutDashboard },
  { title: "Clients", href: "/clients", icon: Users },
  { title: "Devis", href: "/devis", icon: FileSpreadsheet },
  { title: "Factures", href: "/factures", icon: Receipt },
  { title: "Dépenses", href: "/depenses", icon: Wallet },
  { title: "Calendrier", href: "/calendrier", icon: CalendarDays },
  { title: "Comptabilité", href: "/comptabilite", icon: Calculator },
  { title: "Dossier comptable", href: "/dossier-comptable", icon: Paperclip },
  { title: "Paramètres", href: "/parametres", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
      collapsible="none"
      className="border-r border-sidebar-border bg-sidebar"
    >
      <SidebarHeader className="px-4 py-6">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-sidebar-accent"
        >
          <div className="gradient-brand flex size-9 shrink-0 items-center justify-center rounded-lg shadow-lg shadow-indigo-500/25">
            <FileText className="size-[18px] text-white" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold tracking-tight text-sidebar-foreground">
              FacturaPro
            </span>
            <span className="text-[11px] font-medium text-sidebar-foreground/50">
              Gestion commerciale
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
            Menu
          </p>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-150",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-foreground"
                          : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                      )}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-indigo-400" />
                      )}
                      <item.icon
                        className={cn(
                          "size-[18px] shrink-0",
                          isActive
                            ? "text-indigo-400"
                            : "text-sidebar-foreground/50",
                        )}
                        strokeWidth={isActive ? 2.25 : 2}
                      />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-indigo-400" />
            <span className="text-xs font-medium text-sidebar-foreground/80">
              Plan Pro
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-sidebar-foreground/45">
            Accédez à toutes les fonctionnalités avancées.
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
