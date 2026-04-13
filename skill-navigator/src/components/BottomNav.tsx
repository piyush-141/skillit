import { Home, Briefcase, Map, Building2, User } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "home", label: "Home", icon: Home, href: "/" },
  { id: "internships", label: "Internships", icon: Briefcase, href: "/internships" },
  { id: "roadmaps", label: "Roadmaps", icon: Map, href: "/roadmaps" },
  { id: "companies", label: "Companies", icon: Building2, href: "/companies" },
  { id: "profile", label: "Profile", icon: User, href: "/profile" },
] as const;

export type TabId = (typeof tabs)[number]["id"];

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {tabs.map(({ id, label, icon: Icon, href }) => {
          const isActive =
            href === "/"
              ? location.pathname === "/"
              : location.pathname === href || location.pathname.startsWith(`${href}/`);

          return (
            <button
              key={id}
              onClick={() => navigate(href)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 text-[11px] font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
