// APC CSM Dashboard — Dashboard Layout
// Design: Warm Operations — persistent dark sidebar, warm main area

import { Link, useLocation } from "wouter";
import { Users, AlertTriangle, Settings, TrendingUp, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", icon: Users, label: "All Members" },
  { href: "/?filter=flagged", icon: AlertTriangle, label: "Needs Attention" },
  { href: "/?filter=ascension", icon: TrendingUp, label: "Ascension Ready" },
  { href: "/?filter=churn", icon: BarChart2, label: "Churn Risk" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

interface Props {
  children: React.ReactNode;
  title?: string;
}

export function DashboardLayout({ children, title }: Props) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-sidebar-border bg-sidebar">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-display font-bold text-xs">A</span>
            </div>
            <div>
              <p className="font-display font-semibold text-sm text-sidebar-foreground leading-none">APC</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 leading-none">CSM Dashboard</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
            const isActive = href === "/" ? location === "/" && !location.includes("filter") : location === href || location.startsWith(href + "?");
            const isFilter = href.includes("?filter=");
            const filterVal = href.split("?filter=")[1];
            const isFilterActive = isFilter && location.includes(`filter=${filterVal}`);
            const active = isFilter ? isFilterActive : isActive;

            return (
              <Link key={href} href={href}>
                <div
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-display transition-colors duration-150 cursor-pointer",
                    active
                      ? "bg-sidebar-accent text-sidebar-foreground font-medium"
                      : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-sidebar-border">
          <p className="text-[10px] text-muted-foreground">
            Live · Auto-refreshes every 60s
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {title && (
          <header className="px-8 py-5 border-b border-border flex-shrink-0">
            <h1 className="font-display font-semibold text-lg text-foreground">{title}</h1>
          </header>
        )}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
