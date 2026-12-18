import ContentListing from "../../components/ContentListing";
import { getPublishedContent } from "../../lib/contentData";

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const { data, error } = await getPublishedContent("articles");
  return <ContentListing kind="articles" rows={data} error={error} />;
}
