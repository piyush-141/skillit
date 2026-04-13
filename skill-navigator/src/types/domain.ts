export interface Internship {
  id: string;
  title: string;
  company: string;
  domain: string;
  mode: string;
  stipend: string;
  deadline: string | null;
  sourceUrl: string;
  tags: string[];
  description?: string;
}

export interface InternshipListResponse {
  items: Internship[];
  meta: {
    total: number;
    source: "cache" | "database" | "scraper";
  };
}

export interface CompanyTimelineItem {
  stage: string;
  window: string;
  details: string;
}

export interface CompanyInsight {
  companyName: string;
  hiringTimeline: CompanyTimelineItem[];
  selectionProcess: string[];
  roles: string[];
  prepTips: string[];
}

export interface CompanySearchResponse {
  item: CompanyInsight;
  meta: {
    source: "cache" | "database" | "gemini";
  };
}

export interface RoadmapResource {
  title: string;
  url: string;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  resources: RoadmapResource[];
}

export interface Roadmap {
  id: string;
  domain: string;
  steps: RoadmapStep[];
}

export interface RoadmapListResponse {
  items: Roadmap[];
}

export interface RoadmapProgress {
  domain: string;
  completedSteps: string[];
  totalSteps: number;
  progressPercentage: number;
}

export interface RoadmapProgressResponse {
  progress: RoadmapProgress;
}

export interface ProjectIdea {
  id: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  techStack: string[];
  outcome: string;
  problemStatement: string;
  domain: string;
}

export interface ProjectListResponse {
  items: ProjectIdea[];
}

export interface SavedItemPreview {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  preferredDomains: string[];
  roadmapProgress: RoadmapProgress[];
  savedItems: {
    internships: SavedItemPreview[];
    projects: SavedItemPreview[];
  };
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}
