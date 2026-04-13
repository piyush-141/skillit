import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { InternshipCard } from "@/components/cards/InternshipCard";
import { internshipService } from "@/services/internships";
import { profileService } from "@/services/profile";
import { useAuth } from "@/context/AuthContext";

const modeFilters = ["All", "Remote", "Hybrid", "On-site"];
const stipendFilters = ["All", "Paid", "Unpaid"];

export function InternshipsScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const activeMode = searchParams.get("mode") ?? "All";
  const activeStipend = searchParams.get("stipend") ?? "All";
  const activeDomain = searchParams.get("domain") ?? "All";

  const internshipsQuery = useQuery({
    queryKey: ["internships", "list"],
    queryFn: () => internshipService.list(),
  });

  const savedInternships = new Set(user?.savedItems.internships.map((item) => item.id) ?? []);

  const saveMutation = useMutation({
    mutationFn: async ({ internshipId, saved }: { internshipId: string; saved: boolean }) => {
      if (saved) {
        return profileService.removeItem("internship", internshipId);
      }

      return profileService.saveItem("internship", internshipId);
    },
    onSuccess: ({ user: nextUser }) => {
      queryClient.setQueryData(["auth", "me"], nextUser);
    },
  });

  const internships = internshipsQuery.data?.items ?? [];
  const domainFilters = ["All", ...new Set(internships.map((item) => item.domain))];

  const filteredInternships = internships.filter((item) => {
    const matchesSearch = search
      ? `${item.title} ${item.company} ${item.domain} ${item.tags.join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase())
      : true;
    const matchesMode = activeMode === "All" ? true : item.mode === activeMode;
    const matchesStipend =
      activeStipend === "All"
        ? true
        : activeStipend === "Paid"
          ? !/unpaid/i.test(item.stipend)
          : /unpaid/i.test(item.stipend);
    const matchesDomain = activeDomain === "All" ? true : item.domain === activeDomain;

    return matchesSearch && matchesMode && matchesStipend && matchesDomain;
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);

    if (!value || value === "All") {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    setSearchParams(next);
  };

  return (
    <div className="px-4 pt-12 pb-4">
      <h1 className="mb-4 text-lg font-bold text-foreground">Internships</h1>

      <div className="sticky top-0 z-10 bg-background pb-4">
        <SearchBar
          placeholder="Search roles, companies, or tags..."
          value={search}
          onChange={(value) => updateParam("search", value)}
          className="mb-3"
        />

        <div className="mb-2 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {modeFilters.map((mode) => (
            <Chip key={mode} active={activeMode === mode} onClick={() => updateParam("mode", mode)}>
              {mode}
            </Chip>
          ))}
        </div>

        <div className="mb-2 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {stipendFilters.map((stipend) => (
            <Chip
              key={stipend}
              active={activeStipend === stipend}
              onClick={() => updateParam("stipend", stipend)}
            >
              {stipend}
            </Chip>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {domainFilters.map((domain) => (
            <Chip
              key={domain}
              active={activeDomain === domain}
              onClick={() => updateParam("domain", domain)}
            >
              {domain}
            </Chip>
          ))}
        </div>
      </div>

      {internshipsQuery.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="skeleton h-24 w-full" />
          ))}
        </div>
      ) : internshipsQuery.isError ? (
        <ErrorState
          message="Unable to load internships right now."
          onRetry={() => internshipsQuery.refetch()}
        />
      ) : filteredInternships.length ? (
        <div className="space-y-3">
          {filteredInternships.map((internship) => (
            <InternshipCard
              key={internship.id}
              internship={internship}
              saved={savedInternships.has(internship.id)}
              onToggleSave={() => {
                if (!isAuthenticated) {
                  navigate("/auth/login", { state: { from: location.pathname } });
                  return;
                }

                saveMutation.mutate({
                  internshipId: internship.id,
                  saved: savedInternships.has(internship.id),
                });
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title="No internships match these filters"
          description="Try a broader search, or wait for the next import cycle."
        />
      )}
    </div>
  );
}
