import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, ExternalLink } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ErrorState";
import { internshipService } from "@/services/internships";

export function InternshipDetailScreen() {
  const navigate = useNavigate();
  const { internshipId = "" } = useParams();

  const internshipQuery = useQuery({
    queryKey: ["internships", internshipId],
    queryFn: () => internshipService.getById(internshipId),
    enabled: Boolean(internshipId),
  });

  if (internshipQuery.isLoading) {
    return (
      <div className="px-4 pt-12 pb-4">
        <div className="skeleton mb-4 h-5 w-24" />
        <div className="space-y-3">
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-40 w-full" />
        </div>
      </div>
    );
  }

  if (internshipQuery.isError || !internshipQuery.data?.internship) {
    return (
      <div className="px-4 pt-12 pb-4">
        <Button variant="ghost" className="mb-4 px-0" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </Button>
        <ErrorState
          message="We could not load this internship."
          onRetry={() => internshipQuery.refetch()}
        />
      </div>
    );
  }

  const internship = internshipQuery.data.internship;

  return (
    <div className="px-4 pt-12 pb-4">
      <Button variant="ghost" className="mb-4 px-0" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} />
        Back
      </Button>

      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {internship.domain}
        </p>
        <h1 className="mt-1 text-xl font-bold text-foreground">{internship.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{internship.company}</p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mode</p>
          <p className="mt-2 text-sm font-medium text-foreground">{internship.mode}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Stipend</p>
          <p className="mt-2 text-sm font-medium text-foreground">{internship.stipend}</p>
        </div>
        <div className="rounded-lg border p-4 sm:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tags</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[internship.domain, internship.mode, ...internship.tags].map((tag) => (
              <span
                key={`${internship.id}-${tag}`}
                className="rounded-full bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        {internship.deadline ? (
          <div className="rounded-lg border p-4 sm:col-span-2">
            <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Calendar size={12} />
              Deadline
            </p>
            <p className="text-sm font-medium text-foreground">
              {new Date(internship.deadline).toLocaleDateString()}
            </p>
          </div>
        ) : null}
      </div>

      <div className="mb-6 rounded-lg border p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Description
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {internship.description ??
            "No detailed description was stored for this listing yet. Use the source link to review the original posting."}
        </p>
      </div>

      <div className="flex gap-3">
        <Button className="flex-1 gap-2" asChild>
          <a href={internship.sourceUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={16} />
            Open source
          </a>
        </Button>
        <Button variant="outline" className="flex-1" asChild>
          <Link to="/internships">Back to list</Link>
        </Button>
      </div>
    </div>
  );
}
