import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  FileText,
  Lightbulb,
  Map,
  TrendingUp,
} from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Chip } from "@/components/Chip";
import { Button } from "@/components/ui/button";
import { InternshipCard } from "@/components/cards/InternshipCard";
import { internshipService } from "@/services/internships";
import { useAuth } from "@/context/AuthContext";

const featureItems = [
  {
    href: "/internships",
    label: "Internship Aggregator",
    desc: "Find openings, compare roles, and save deadlines",
    icon: Briefcase,
    span: "col-span-2",
  },
  {
    href: "/roadmaps",
    label: "Skill Roadmaps",
    desc: "Track your learning path step by step",
    icon: Map,
    span: "",
  },
  {
    href: "/projects",
    label: "Project Ideas",
    desc: "Build portfolio-ready work",
    icon: Lightbulb,
    span: "",
  },
  {
    href: "/companies",
    label: "Companies Search",
    desc: "Hiring timeline, process, and prep tips",
    icon: Building2,
    span: "col-span-2",
  },
  {
    href: "/resume",
    label: "Resume Builder",
    desc: "Generate an ATS-friendly draft",
    icon: FileText,
    span: "col-span-2",
  },
];

export function HomeScreen() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [search, setSearch] = useState("");

  const internshipsQuery = useQuery({
    queryKey: ["internships", "home"],
    queryFn: () => internshipService.list(),
  });

  return (
    <div className="px-4 pt-12 pb-4">
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">
          {isAuthenticated ? `Welcome back, ${user?.name?.split(" ")[0]}` : "Welcome to SkillIt"}
        </p>
        <h1 className="text-xl font-bold text-foreground">Plan faster, apply smarter.</h1>
      </div>

      <form
        className="mb-8"
        onSubmit={(event) => {
          event.preventDefault();
          if (!search.trim()) {
            return;
          }

          navigate(`/internships?search=${encodeURIComponent(search.trim())}`);
        }}
      >
        <SearchBar
          placeholder="Search internships, companies, or domains..."
          value={search}
          onChange={setSearch}
        />
      </form>

      <div className="mb-8 grid grid-cols-2 gap-3">
        {featureItems.map((item) => (
          <button
            key={item.href}
            onClick={() => navigate(item.href)}
            className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors hover:bg-secondary ${item.span}`}
          >
            <item.icon size={20} className="mb-3 text-primary" />
            <span className="text-sm font-semibold text-foreground">{item.label}</span>
            <span className="mt-0.5 text-xs text-muted-foreground">{item.desc}</span>
          </button>
        ))}
      </div>

      <section className="mb-8 rounded-xl border bg-secondary/40 p-4">
        <div className="mb-3 flex items-center gap-1.5">
          <TrendingUp size={14} className="text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Your focus areas</h2>
        </div>
        {user?.preferredDomains?.length ? (
          <div className="flex flex-wrap gap-2">
            {user.preferredDomains.map((domain) => (
              <Chip key={domain}>{domain}</Chip>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Create an account to save preferred domains and roadmap progress.
            </p>
            <Button size="sm" onClick={() => navigate("/auth/register")}>
              Set up your profile
            </Button>
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Latest internships</h2>
          <Button variant="link" className="px-0" onClick={() => navigate("/internships")}>
            View all
          </Button>
        </div>

        {internshipsQuery.isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((item) => (
              <div key={item} className="skeleton h-24 w-full" />
            ))}
          </div>
        ) : internshipsQuery.data?.items.length ? (
          <div className="space-y-3">
            {internshipsQuery.data.items.slice(0, 3).map((internship) => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border p-4 text-sm text-muted-foreground">
            Internship data appears here after the backend refresh job imports listings.
          </p>
        )}
      </section>
    </div>
  );
}
