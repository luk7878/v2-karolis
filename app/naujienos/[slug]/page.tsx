import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContentDetail from "../../../components/ContentDetail";
import { getPublishedContentBySlug } from "../../../lib/contentData";
import { isProjectNews } from "../../../lib/projectNews";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isProjectNews(slug)) return {};
  const { data } = await getPublishedContentBySlug("projects", slug);
  return { title: data?.title_lt || "Naujienos | ASTA", alternates: { canonical: "/projektai/" + slug } };
}

export default async function NewsDetail({ params }: Props) {
  const { slug } = await params;
  if (!isProjectNews(slug)) notFound();
  const { data, error } = await getPublishedContentBySlug("projects", slug);
  if (!data && !error) notFound();
  return <ContentDetail kind="projects" item={data} error={error} news />;
}
