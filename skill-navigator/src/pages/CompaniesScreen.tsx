import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Sparkles } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";

export function CompaniesScreen() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  return (
    <div className="px-4 pt-12 pb-4">
      <h1 className="mb-4 text-lg font-bold text-foreground">Companies Search</h1>

      <div className="mb-6 rounded-xl border bg-secondary/40 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles size={16} className="text-primary" />
          <h2 className="text-sm font-semibold text-foreground">AI-generated company brief</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Search a company to fetch hiring timeline, interview process, common roles, and prep
          guidance. Cached results return instantly; uncached searches are generated on demand.
        </p>
      </div>

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!search.trim()) {
            return;
          }

          navigate(`/companies/result?q=${encodeURIComponent(search.trim())}`);
        }}
      >
        <SearchBar
          placeholder="Search a company..."
          value={search}
          onChange={setSearch}
        />
        <Button className="w-full" type="submit">
          Search company
        </Button>
      </form>

      <div className="mt-8 rounded-lg border p-4">
        <div className="mb-2 flex items-center gap-2">
          <Building2 size={16} className="text-primary" />
          <p className="text-sm font-semibold text-foreground">What you get</p>
        </div>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>Hiring timeline across semesters or off-cycle drives</li>
          <li>Interview steps and role categories</li>
          <li>Preparation tips sourced through the backend company service</li>
        </ul>
      </div>
    </div>
  );
}
