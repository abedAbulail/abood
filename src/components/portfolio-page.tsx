import { Portfolio, type PortfolioProps } from "./portfolio";
import { getProjects } from "@/lib/projects";

export async function PortfolioPage(props: Omit<PortfolioProps,"projects">) {
  return <Portfolio {...props} projects={await getProjects(props.lang)}/>;
}
