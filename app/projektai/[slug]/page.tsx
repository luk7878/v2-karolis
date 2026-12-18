import ContentDetail from "../../../components/ContentDetail";
import type { Metadata } from "next";
import { projectImage } from "../../../lib/projectNews";

export const dynamic = "force-dynamic";
import { getPublishedContentBySlug } from "../../../lib/contentData";
export async function generateMetadata({
  params,
}: {
  params: { slug: string } | Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: x } = await getPublishedContentBySlug("projects", slug);
  return {
    title: x?.seo_title_lt || x?.title_lt || "Projektas — CONSUST",
    description: x?.seo_description_lt || x?.summary_lt || "",
    openGraph: x?.social_image_url
      ? { images: [projectImage(x.social_image_url)] }
      : undefined,
  };
}
export default async function ProjectPage({
  params,
}: {
  params: { slug: string } | Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, error } = await getPublishedContentBySlug("projects", slug);
  return <ContentDetail kind="projects" item={data} error={error} />;
}
