export type ProjectCopy = {
  short: string; category: string; description: string; tags: string[];
  bullets: string[]; stack: string[]; challenge: string; approach: string; flow: string; focus: string;
};
export type ProjectImage = { src: string; alt: string; caption: string; width: number; height: number; illustrative: boolean };
export type Project = ProjectCopy & { slug: string; status: "published" | "in-progress"; liveUrl: string | null; gallery: ProjectImage[] };
