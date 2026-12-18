import ContentDetail from "../../../components/ContentDetail";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
import { getPublishedContentBySlug } from "../../../lib/contentData";
export async function generateMetadata({
  params,
}: {
  params: { slug: string } | Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: x } = await getPublishedContentBySlug("articles", slug);
  return {
    title: x?.seo_title_lt || x?.title_lt || "Straipsnis — CONSUST",
    description: x?.seo_description_lt || x?.excerpt_lt || "",
    openGraph: x?.social_image_url
      ? { images: [x.social_image_url] }
      : undefined,
  };
}
export default async function ArticlePage({
  params,
}: {
  params: { slug: string } | Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, error } = await getPublishedContentBySlug("articles", slug);
  return <ContentDetail kind="articles" item={data} error={error} />;
}
