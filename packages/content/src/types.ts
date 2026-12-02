export interface NavItem {
  id: string;
  label: string;
  href?: string;
}

export interface HeroContent {
  badge: string;
  title: string[];
  cta: {
    label: string;
    href: string;
  };
}

export interface DiscoverScheduleItem {
  week: string;
  title: string;
  detail: string;
}

export interface DiscoverScheduleDetail {
  kind: "schedule";
  heading: string;
  weeks: DiscoverScheduleItem[];
}

export interface DiscoverChecklistItem {
  title: string;
  detail: string;
}

export interface DiscoverChecklistDetail {
  kind: "checklist";
  heading: string;
  items: DiscoverChecklistItem[];
}

export interface DiscoverRoleItem {
  role: string;
  summary: string;
}

export interface DiscoverTeamDetail {
  kind: "team";
  heading: string;
  roles: DiscoverRoleItem[];
  highlightTitle: string;
  highlightNote: string;
}

export type DiscoverTrackDetail =
  | DiscoverChecklistDetail
  | DiscoverTeamDetail
  | DiscoverScheduleDetail;

export interface DiscoverTrack {
  id: string;
  tabLabel: string;
  kicker: string;
  title: string;
  description: string;
  linkLabel: string;
  href: string;
  detail: DiscoverTrackDetail;
}

export interface DiscoverContent {
  title: string;
  description: string;
  tracks: DiscoverTrack[];
}

export interface AboutFeature {
  icon: "belajar" | "kolaborasi" | "berkembang";
  title: string;
  description: string;
}

export interface AboutContent {
  chip: string;
  title: string[];
  description: string;
  features: AboutFeature[];
  cta: {
    label: string;
    href: string;
  };
}

export interface ApproachContent {
  eyebrow: string;
  title: string[];
  description: string;
  cta: {
    label: string;
    href: string;
  };
}

export interface ServiceItem {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  href: string;
}

export interface ServicesContent {
  title: string;
  description: string;
  approach: ApproachContent;
  items: ServiceItem[];
}

export interface BlogArticleSection {
  heading: string;
  body: string[];
}

export interface BlogPost {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  linkLabel: string;
  readTime: string;
  featured?: boolean;
  sections: BlogArticleSection[];
}

export interface BlogContent {
  title: string;
  description: string;
  posts: BlogPost[];
}

export interface ContactContent {
  title: string[];
  description: string[];
  question: string;
  topics: string[];
  channelUrl: string;
  channelLabel: string;
  copyButtonLabel: string;
  note: string;
}

export interface FooterContent {
  brand: string;
  tagline: string;
  homeAction: string;
  roadmapAction: string;
}

export type IdeaStage = "usulan" | "cari-tim" | "dibangun" | "naik-proyek";

export interface IdeaProposer {
  name: string;
  github?: string;
}

export interface IdeaItem {
  slug: string;
  title: string;
  problem: string;
  proposedSolution: string;
  stage: IdeaStage;
  progress?: number;
  neededRoles: string[];
  suggestedStack?: string[];
  proposer: IdeaProposer;
  discussionUrl?: string;
  previewUrl?: string;
}

export type ProjectStatus = "berjalan" | "uji-coba" | "selesai";

export interface ProjectContributor {
  name: string;
  role: string;
  github?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  description: string[];
  status: ProjectStatus;
  progress: number;
  missingFeatures: string[];
  stack: string[];
  contributors: ProjectContributor[];
  repoUrl: string;
  demoUrl?: string;
  playgroundUrl?: string;
  originIdeaSlug?: string;
  updatedAt: string;
}

export type PlaygroundTemplateKind = "static" | "typescript" | "react";

export interface PlaygroundFile {
  path: string;
  content: string;
}

export interface PlaygroundTemplate {
  slug: string;
  title: string;
  description: string;
  kind: PlaygroundTemplateKind;
  entry: string;
  files: PlaygroundFile[];
}

export interface SiteContent {
  name: string;
  title: string;
  description: string;
  tagline: string;
  repoUrl: string;
  nav: NavItem[];
  hero: HeroContent;
  discover: DiscoverContent;
  about: AboutContent;
  services: ServicesContent;
  blog: BlogContent;
  contact: ContactContent;
  footer: FooterContent;
}

export interface RoadmapStep {
  number: string;
  title: string;
  description: string;
  icon: string;
}

export interface RoadmapCard {
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  tone: "light" | "blue";
}

export interface Roadmap {
  slug: string;
  label: string;
  title: string;
  subtitle: string;
  steps: RoadmapStep[];
  cards: [RoadmapCard, RoadmapCard];
}
