import { Outlet, useRouterState } from "@tanstack/react-router";
import { useAuth } from "../hooks/useAuth";
import { AdminSidebar } from "./AdminSidebar";
import { NavBar } from "./NavBar";

export function Layout() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { isAdmin } = useAuth();
  const isAdminRoute = currentPath.startsWith("/admin");

  if (isAdminRoute && isAdmin) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Outlet />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>© {new Date().getFullYear()} MediShop.</span>
              <span>Built with love using</span>
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 font-medium transition-colors"
              >
                caffeine.ai
              </a>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>HIPAA Compliant</span>
              <span>•</span>
              <span>FDA Approved Products</span>
              <span>•</span>
              <span>Secure & Private</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
