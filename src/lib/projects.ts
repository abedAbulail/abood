import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { query } from "./db";
import type { Locale } from "./content";
import type { Project, ProjectCopy } from "./project-types";

type ImageRow = { id: string; width: number; height: number; illustrative: boolean; labels: Record<Locale,string> };
type ProjectRow = { slug: string; status: Project["status"]; live_url: string | null; content: Record<Locale,ProjectCopy>; images: ImageRow[] };
const catalog = unstable_cache(async () => query<ProjectRow>(`
  SELECT p.slug,p.status,p.live_url,p.content,
    COALESCE(jsonb_agg(jsonb_build_object('id',i.id,'width',i.width,'height',i.height,
      'illustrative',i.illustrative,'labels',i.labels) ORDER BY i.sort_order)
      FILTER (WHERE i.id IS NOT NULL),'[]'::jsonb) AS images
  FROM portfolio_projects p LEFT JOIN portfolio_project_images i ON i.project_slug=p.slug
  GROUP BY p.slug ORDER BY p.sort_order,p.slug
`), ["portfolio-project-catalog-v1"], { revalidate: 60, tags: ["portfolio-projects"] });

export const getProjects = cache(async (lang: Locale): Promise<Project[]> => (await catalog()).map(row => ({
  ...row.content[lang], slug: row.slug, status: row.status, liveUrl: row.live_url,
  gallery: row.images.map(image => ({ src: `/api/project-images/${image.id}`, width: image.width, height: image.height,
    illustrative: image.illustrative, alt: image.labels[lang], caption: image.labels[lang] }))
})));
export const getProject = cache(async (slug: string, lang: Locale) => (await getProjects(lang)).find(project=>project.slug===slug) ?? null);
