import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FolderOpen } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { SearchBar } from "@/components/SearchBar";
import { Chip } from "@/components/Chip";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { projectService } from "@/services/projects";
import { profileService } from "@/services/profile";
import { useAuth } from "@/context/AuthContext";

const difficultyFilters = ["All", "Beginner", "Intermediate", "Advanced"];

export function ProjectsScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const difficultyFilter = searchParams.get("difficulty") ?? "All";
  const selectedProjectId = searchParams.get("project");

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: () => projectService.list(),
  });

  const savedProjects = new Set(user?.savedItems.projects.map((item) => item.id) ?? []);

  const saveMutation = useMutation({
    mutationFn: async ({ projectId, saved }: { projectId: string; saved: boolean }) => {
      if (saved) {
        return profileService.removeItem("project", projectId);
      }

      return profileService.saveItem("project", projectId);
    },
    onSuccess: ({ user: nextUser }) => {
      queryClient.setQueryData(["auth", "me"], nextUser);
    },
  });

  const projects = projectsQuery.data?.items ?? [];
  const filteredProjects = projects.filter((project) => {
    const matchesSearch = search
      ? `${project.title} ${project.domain} ${project.techStack.join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase())
      : true;

    const matchesDifficulty =
      difficultyFilter === "All" ? true : project.difficulty === difficultyFilter;

    return matchesSearch && matchesDifficulty;
  });

  const selectedProject =
    filteredProjects.find((project) => project.id === selectedProjectId) ??
    projects.find((project) => project.id === selectedProjectId) ??
    null;

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);

    if (!value || value === "All") {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    setSearchParams(next);
  };

  if (selectedProject) {
    const isSaved = savedProjects.has(selectedProject.id);

    return (
      <div className="px-4 pt-12 pb-4">
        <Button
          variant="ghost"
          className="mb-4 px-0"
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.delete("project");
            setSearchParams(next);
          }}
        >
          <ArrowLeft size={16} />
          Back
        </Button>

        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-foreground">{selectedProject.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{selectedProject.domain}</p>
          </div>
          <Button
            size="sm"
            variant={isSaved ? "outline" : "default"}
            onClick={() => {
              if (!isAuthenticated) {
                navigate("/auth/login", { state: { from: location.pathname } });
                return;
              }

              saveMutation.mutate({
                projectId: selectedProject.id,
                saved: isSaved,
              });
            }}
          >
            {isSaved ? "Saved" : "Save"}
          </Button>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Problem Statement
            </h3>
            <p className="text-sm leading-relaxed text-foreground">
              {selectedProject.problemStatement}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Expected Outcome
            </h3>
            <p className="text-sm text-foreground">{selectedProject.outcome}</p>
          </div>

          <div className="rounded-lg border p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Suggested Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedProject.techStack.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-12 pb-4">
      <h1 className="mb-4 text-lg font-bold text-foreground">Project Ideas</h1>

      <SearchBar
        placeholder="Search projects..."
        value={search}
        onChange={(value) => updateParam("search", value)}
        className="mb-3"
      />

      <div className="mb-4 flex gap-2 overflow-x-auto scrollbar-none">
        {difficultyFilters.map((filter) => (
          <Chip
            key={filter}
            active={difficultyFilter === filter}
            onClick={() => updateParam("difficulty", filter)}
          >
            {filter}
          </Chip>
        ))}
      </div>

      {projectsQuery.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-24 w-full" />
          ))}
        </div>
      ) : projectsQuery.isError ? (
        <ErrorState
          message="Unable to load project ideas."
          onRetry={() => projectsQuery.refetch()}
        />
      ) : filteredProjects.length ? (
        <div className="space-y-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              saved={savedProjects.has(project.id)}
              onOpen={() => {
                const next = new URLSearchParams(searchParams);
                next.set("project", project.id);
                setSearchParams(next);
              }}
              onToggleSave={() => {
                if (!isAuthenticated) {
                  navigate("/auth/login", { state: { from: location.pathname } });
                  return;
                }

                saveMutation.mutate({
                  projectId: project.id,
                  saved: savedProjects.has(project.id),
                });
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderOpen}
          title="No projects found"
          description="Try a different search term or difficulty filter."
        />
      )}
    </div>
  );
}
