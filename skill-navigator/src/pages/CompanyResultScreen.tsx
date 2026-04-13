import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, ChevronRight, Clock, Lightbulb, Tag } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { ErrorState } from "@/components/ErrorState";
import { EmptyState } from "@/components/EmptyState";
import { companyService } from "@/services/companies";
import { Button } from "@/components/ui/button";

export function CompanyResultScreen() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  const companyQuery = useQuery({
    queryKey: ["companies", query],
    queryFn: () => companyService.search(query),
    enabled: Boolean(query),
  });

  if (!query) {
    return (
      <div className="px-4 pt-12 pb-4">
        <EmptyState
          icon={Clock}
          title="Missing company name"
          description="Go back and search for a company to generate results."
          action={{ label: "Back to search", onClick: () => window.history.back() }}
        />
      </div>
    );
  }

  if (companyQuery.isLoading) {
    return (
      <div className="px-4 pt-12 pb-4">
        <div className="skeleton mb-4 h-5 w-28" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="skeleton h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (companyQuery.isError || !companyQuery.data?.item) {
    return (
      <div className="px-4 pt-12 pb-4">
        <Button variant="ghost" className="mb-4 px-0" asChild>
          <Link to="/companies">
            <ArrowLeft size={16} />
            Back to search
          </Link>
        </Button>
        <ErrorState
          message="We could not generate company insights for this search."
          onRetry={() => companyQuery.refetch()}
        />
      </div>
    );
  }

  const result = companyQuery.data.item;

  return (
    <div className="px-4 pt-12 pb-4">
      <Button variant="ghost" className="mb-4 px-0" asChild>
        <Link to="/companies">
          <ArrowLeft size={16} />
          Back to search
        </Link>
      </Button>

      <div className="mb-1 flex items-center gap-2">
        <h1 className="text-lg font-bold text-foreground">{result.companyName}</h1>
        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
          {companyQuery.data.meta.source}
        </span>
      </div>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Clock size={12} />
          Hiring Timeline
        </h2>
        <div className="relative ml-2">
          {result.hiringTimeline.map((item, index) => (
            <div key={`${item.stage}-${item.window}`} className="relative flex gap-3 pb-4 last:pb-0">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-primary" />
                {index < result.hiringTimeline.length - 1 ? <div className="w-px flex-1 bg-border" /> : null}
              </div>
              <div className="-mt-0.5">
                <span className="text-xs font-semibold text-foreground">
                  {item.stage} · {item.window}
                </span>
                <p className="text-xs text-muted-foreground">{item.details}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <ChevronRight size={12} />
          Selection Process
        </h2>
        <div className="space-y-1.5">
          {result.selectionProcess.map((step, index) => (
            <div key={step} className="flex items-center gap-2.5 rounded-md bg-secondary px-3 py-2 text-sm">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {index + 1}
              </span>
              {step}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Tag size={12} />
          Roles
        </h2>
        <div className="flex flex-wrap gap-2">
          {result.roles.map((role) => (
            <span
              key={role}
              className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
            >
              {role}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Lightbulb size={12} />
          Prep Tips
        </h2>
        <ul className="space-y-2">
          {result.prepTips.map((tip) => (
            <li key={tip} className="flex gap-2 text-sm text-muted-foreground">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-success" />
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
