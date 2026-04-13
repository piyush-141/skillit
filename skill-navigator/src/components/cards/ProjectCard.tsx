import { Bookmark, BookmarkCheck } from "lucide-react";
import type { ProjectIdea } from "@/types/domain";

interface ProjectCardProps {
  project: ProjectIdea;
  saved?: boolean;
  onOpen: () => void;
  onToggleSave?: () => void;
}

const difficultyStyles = {
  Beginner: "bg-success/10 text-success",
  Intermediate: "bg-warning/10 text-warning",
  Advanced: "bg-destructive/10 text-destructive",
} as const;

export function ProjectCard({
  project,
  saved = false,
  onOpen,
  onToggleSave,
}: ProjectCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full rounded-lg border p-4 text-left transition-colors hover:bg-secondary/60"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{project.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{project.outcome}</p>
        </div>
        {onToggleSave ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleSave();
            }}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            aria-label={saved ? "Remove from saved items" : "Save project"}
          >
            {saved ? <BookmarkCheck size={16} className="text-primary" /> : <Bookmark size={16} />}
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${difficultyStyles[project.difficulty]}`}>
          {project.difficulty}
        </span>
        <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {project.domain}
        </span>
        {project.techStack.slice(0, 3).map((item) => (
          <span key={`${project.id}-${item}`} className="text-[10px] text-muted-foreground">
            {item}
          </span>
        ))}
      </div>
    </button>
  );
}
