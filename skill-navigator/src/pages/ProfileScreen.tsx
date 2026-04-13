import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bookmark, Briefcase, FolderOpen, LogOut, Map, TrendingUp } from "lucide-react";
import { Chip } from "@/components/Chip";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { roadmapService } from "@/services/roadmaps";
import { profileService } from "@/services/profile";

export function ProfileScreen() {
  const { logout, refreshUser, user } = useAuth();
  const [selectedDomains, setSelectedDomains] = useState<string[]>(user?.preferredDomains ?? []);

  const roadmapsQuery = useQuery({
    queryKey: ["roadmaps", "profile"],
    queryFn: () => roadmapService.list(),
  });

  useEffect(() => {
    setSelectedDomains(user?.preferredDomains ?? []);
  }, [user?.preferredDomains]);

  const updatePreferencesMutation = useMutation({
    mutationFn: (preferredDomains: string[]) => profileService.updatePreferences(preferredDomains),
    onSuccess: async () => {
      await refreshUser();
    },
  });

  const availableDomains = roadmapsQuery.data?.items.map((item) => item.domain) ?? [];

  return (
    <div className="px-4 pt-12 pb-4">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-lg font-bold text-foreground">{user?.name}</h1>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={logout}>
          <LogOut size={16} />
          Logout
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2">
        {[
          {
            label: "Saved",
            value: (user?.savedItems.internships.length ?? 0) + (user?.savedItems.projects.length ?? 0),
            icon: Bookmark,
          },
          { label: "Roadmaps", value: user?.roadmapProgress.length ?? 0, icon: Map },
          { label: "Projects", value: user?.savedItems.projects.length ?? 0, icon: FolderOpen },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col items-center rounded-lg border py-3">
            <stat.icon size={16} className="mb-1 text-primary" />
            <span className="text-lg font-bold text-foreground">{stat.value}</span>
            <span className="text-[10px] text-muted-foreground">{stat.label}</span>
          </div>
        ))}
      </div>

      <section className="mb-6 rounded-lg border p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Preferred domains</h2>
          <Button
            size="sm"
            onClick={() => updatePreferencesMutation.mutate(selectedDomains)}
            disabled={updatePreferencesMutation.isPending}
          >
            Save
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {availableDomains.map((domain) => {
            const active = selectedDomains.includes(domain);

            return (
              <Chip
                key={domain}
                active={active}
                onClick={() =>
                  setSelectedDomains((current) =>
                    current.includes(domain)
                      ? current.filter((item) => item !== domain)
                      : [...current, domain],
                  )
                }
              >
                {domain}
              </Chip>
            );
          })}
        </div>
      </section>

      <section className="mb-5">
        <h2 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Briefcase size={12} />
          Saved Internships
        </h2>
        <div className="space-y-1.5">
          {user?.savedItems.internships.length ? (
            user.savedItems.internships.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className="flex items-center justify-between rounded-lg border px-3 py-2.5 transition-colors hover:bg-secondary"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                </div>
              </Link>
            ))
          ) : (
            <p className="rounded-lg border p-3 text-sm text-muted-foreground">
              Save internships from the listings screen to see them here.
            </p>
          )}
        </div>
      </section>

      <section className="mb-5">
        <h2 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <FolderOpen size={12} />
          Saved Projects
        </h2>
        <div className="space-y-1.5">
          {user?.savedItems.projects.length ? (
            user.savedItems.projects.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className="flex items-center justify-between rounded-lg border px-3 py-2.5 transition-colors hover:bg-secondary"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                </div>
              </Link>
            ))
          ) : (
            <p className="rounded-lg border p-3 text-sm text-muted-foreground">
              Save projects you want to build from the project ideas screen.
            </p>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <TrendingUp size={12} />
          Roadmap Progress
        </h2>
        <div className="space-y-3">
          {user?.roadmapProgress.length ? (
            user.roadmapProgress.map((item) => (
              <div key={item.domain} className="rounded-lg border px-3 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{item.domain}</span>
                  <span className="text-xs text-muted-foreground">{item.progressPercentage}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${item.progressPercentage}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="rounded-lg border p-3 text-sm text-muted-foreground">
              Start a roadmap to track progress here.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
