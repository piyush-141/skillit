import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  ExternalLink,
  Lock,
  Map,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/button";
import { roadmapService } from "@/services/roadmaps";
import { useAuth } from "@/context/AuthContext";

const statusConfig = {
  completed: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10", label: "Completed" },
  "in-progress": { icon: Circle, color: "text-primary", bg: "bg-primary/10", label: "In Progress" },
  locked: { icon: Lock, color: "text-muted-foreground", bg: "bg-muted", label: "Locked" },
};

export function RoadmapsScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  const roadmapsQuery = useQuery({
    queryKey: ["roadmaps"],
    queryFn: () => roadmapService.list(),
  });

  const selectedDomain = searchParams.get("domain") ?? "";

  useEffect(() => {
    if (selectedDomain || !roadmapsQuery.data?.items.length) {
      return;
    }

    const preferredDomain = user?.preferredDomains.find((domain) =>
      roadmapsQuery.data.items.some((roadmap) => roadmap.domain === domain),
    );

    const initialDomain = preferredDomain ?? roadmapsQuery.data.items[0].domain;
    setSearchParams({ domain: initialDomain });
  }, [roadmapsQuery.data?.items, selectedDomain, setSearchParams, user?.preferredDomains]);

  const selectedRoadmap = roadmapsQuery.data?.items.find((item) => item.domain === selectedDomain);

  const progressQuery = useQuery({
    queryKey: ["roadmaps", "progress", selectedDomain],
    queryFn: () => roadmapService.getProgress(selectedDomain),
    enabled: Boolean(selectedDomain) && isAuthenticated,
  });

  const completedSteps = progressQuery.data?.progress.completedSteps ?? [];

  const progressMutation = useMutation({
    mutationFn: ({ domain, nextSteps }: { domain: string; nextSteps: string[] }) =>
      roadmapService.saveProgress(domain, nextSteps),
    onSuccess: ({ progress }) => {
      queryClient.setQueryData(["roadmaps", "progress", progress.domain], { progress });
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });

  if (roadmapsQuery.isLoading) {
    return (
      <div className="px-4 pt-12 pb-4">
        <div className="skeleton mb-4 h-10 w-full" />
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (roadmapsQuery.isError) {
    return (
      <div className="px-4 pt-12 pb-4">
        <ErrorState
          message="Roadmaps are unavailable right now."
          onRetry={() => roadmapsQuery.refetch()}
        />
      </div>
    );
  }

  const domains = roadmapsQuery.data?.items.map((item) => item.domain) ?? [];

  return (
    <div className="px-4 pt-12 pb-4">
      <h1 className="mb-4 text-lg font-bold text-foreground">Skill Roadmaps</h1>

      <div className="relative mb-6">
        <button
          onClick={() => setDropdownOpen((value) => !value)}
          className="flex w-full items-center justify-between rounded-lg border bg-background px-4 py-3 text-sm"
        >
          <span className={selectedDomain ? "font-medium text-foreground" : "text-muted-foreground"}>
            {selectedDomain || "Select a roadmap"}
          </span>
          <ChevronDown size={16} className="text-muted-foreground" />
        </button>

        {dropdownOpen ? (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border bg-background shadow-sm">
            {domains.map((domain) => (
              <button
                key={domain}
                onClick={() => {
                  setSearchParams({ domain });
                  setDropdownOpen(false);
                  setExpandedStep(null);
                }}
                className="w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-secondary first:rounded-t-lg last:rounded-b-lg"
              >
                {domain}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {!selectedRoadmap ? (
        <EmptyState
          icon={Map}
          title="Choose a roadmap"
          description="Select a domain to load the learning steps."
        />
      ) : (
        <>
          <div className="mb-4 rounded-lg border bg-secondary/40 p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">{selectedRoadmap.domain}</p>
              <p className="text-xs text-muted-foreground">
                {progressQuery.data?.progress.progressPercentage ?? 0}% complete
              </p>
            </div>
            <div className="h-2 rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progressQuery.data?.progress.progressPercentage ?? 0}%` }}
              />
            </div>
            {!isAuthenticated ? (
              <p className="mt-3 text-xs text-muted-foreground">
                <Link to="/auth/login" className="font-medium text-primary hover:underline">
                  Sign in
                </Link>{" "}
                to save roadmap progress.
              </p>
            ) : null}
          </div>

          <div className="relative">
            {selectedRoadmap.steps.map((step, index) => {
              const isCompleted = completedSteps.includes(step.id);
              const isCurrent = !isCompleted && completedSteps.length === index;
              const status = isCompleted ? "completed" : isCurrent ? "in-progress" : "locked";
              const config = statusConfig[status];
              const StatusIcon = config.icon;
              const isExpanded = expandedStep === step.id;
              const isLast = index === selectedRoadmap.steps.length - 1;

              return (
                <div key={step.id} className="relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${config.bg}`}>
                      <StatusIcon size={16} className={config.color} />
                    </div>
                    {!isLast ? <div className="w-px flex-1 bg-border" /> : null}
                  </div>

                  <div className={`mb-4 flex-1 ${isLast ? "" : "pb-2"}`}>
                    <button
                      onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-foreground">{step.title}</span>
                        <span className={`text-[10px] font-medium ${config.color}`}>{config.label}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>
                    </button>

                    {isExpanded ? (
                      <div className="mt-3 animate-slide-up space-y-3">
                        <div className="rounded-lg border p-3">
                          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Resources
                          </h4>
                          <div className="space-y-2">
                            {step.resources.map((resource) => (
                              <a
                                key={resource.title}
                                href={resource.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 text-sm text-primary hover:underline"
                              >
                                <ExternalLink size={12} />
                                {resource.title}
                              </a>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">
                            Estimated effort: {step.estimatedHours}h
                          </p>
                          {isAuthenticated ? (
                            <Button
                              size="sm"
                              variant={isCompleted ? "outline" : "default"}
                              onClick={() => {
                                const nextSteps = isCompleted
                                  ? completedSteps.filter((item) => item !== step.id)
                                  : [...completedSteps, step.id];

                                progressMutation.mutate({
                                  domain: selectedRoadmap.domain,
                                  nextSteps,
                                });
                              }}
                            >
                              {isCompleted ? "Mark incomplete" : "Mark complete"}
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
