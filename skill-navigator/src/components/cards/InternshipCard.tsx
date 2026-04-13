import { Bookmark, BookmarkCheck, Calendar, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import type { Internship } from "@/types/domain";

interface InternshipCardProps {
  internship: Internship;
  saved?: boolean;
  onToggleSave?: () => void;
}

export function InternshipCard({
  internship,
  saved = false,
  onToggleSave,
}: InternshipCardProps) {
  return (
    <div className="rounded-lg border p-4 transition-colors hover:bg-secondary/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/internships/${internship.id}`}
            className="text-sm font-semibold text-foreground hover:text-primary"
          >
            {internship.title}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">{internship.company}</p>
        </div>
        <div className="flex items-center gap-1">
          {onToggleSave ? (
            <button
              type="button"
              onClick={onToggleSave}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
              aria-label={saved ? "Remove from saved items" : "Save internship"}
            >
              {saved ? <BookmarkCheck size={16} className="text-primary" /> : <Bookmark size={16} />}
            </button>
          ) : null}
          <a
            href={internship.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            aria-label="Open source listing"
          >
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {[internship.domain, internship.mode, internship.stipend, ...internship.tags].filter(Boolean).map((tag) => (
          <span
            key={`${internship.id}-${tag}`}
            className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
          >
            {tag}
          </span>
        ))}

        {internship.deadline ? (
          <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
            <Calendar size={10} />
            {new Date(internship.deadline).toLocaleDateString()}
          </span>
        ) : null}
      </div>
    </div>
  );
}
