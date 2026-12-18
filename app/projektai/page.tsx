import ContentListing from "../../components/ContentListing";
import { getPublishedContent } from "../../lib/contentData";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { data, error } = await getPublishedContent("projects");
  return <ContentListing kind="projects" rows={data} error={error} />;
}
