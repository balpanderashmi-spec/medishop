import { Badge } from "@/components/ui/badge";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  ClipboardList,
  FileText,
  Package,
  Settings,
  Users,
} from "lucide-react";
import { useAllPrescriptions } from "../hooks/usePrescriptions";
import { PrescriptionStatus } from "../types";

const sidebarLinks = [
  { to: "/admin", label: "Dashboard", icon: BarChart3, exact: true },
  {
    to: "/admin/prescriptions",
    label: "Prescriptions",
    icon: FileText,
    badgeKey: "prescriptions",
  },
  { to: "/admin/inventory", label: "Inventory", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { data: prescriptions } = useAllPrescriptions();

  const pendingCount =
    prescriptions?.filter((p) => p.status === PrescriptionStatus.pending)
      .length ?? 0;

  return (
    <aside className="w-64 shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col min-h-screen">
      {/* Sidebar Header */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
          <Activity className="h-4 w-4" />
        </div>
        <div>
          <span className="font-display font-bold text-base text-sidebar-foreground">
            MediPharma
          </span>
          <p className="text-xs text-muted-foreground -mt-0.5">Admin Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {sidebarLinks.map((link) => {
          const Icon = link.icon;
          const isActive = link.exact
            ? currentPath === link.to
            : currentPath.startsWith(link.to);

          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 group ${
                isActive
                  ? "bg-sidebar-primary/15 text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/20"
              }`}
              data-ocid={`admin.sidebar.${link.label.toLowerCase().replace(/\s+/g, "_")}.link`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/70"}`}
                />
                {link.label}
              </div>
              {link.badgeKey === "prescriptions" && pendingCount > 0 && (
                <Badge
                  variant="secondary"
                  className="text-xs h-5 px-1.5 bg-primary/15 text-primary border-0"
                  data-ocid="admin.sidebar.prescriptions.badge"
                >
                  {pendingCount}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </aside>
  );
}
