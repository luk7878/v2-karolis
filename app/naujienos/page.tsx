import type { Metadata } from "next";
import ContentListing from "../../components/ContentListing";
import { getPublishedContent } from "../../lib/contentData";
import { isProjectNews } from "../../lib/projectNews";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Naujienos | ASTA", alternates: { canonical: "/naujienos" } };

export default async function NewsPage() {
  const { data, error } = await getPublishedContent("projects");
  return <ContentListing kind="projects" news rows={data.filter(row => row.slug && isProjectNews(row.slug))} error={error} />;
}
