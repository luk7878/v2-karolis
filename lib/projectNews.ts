export const newsSlugs = [
  "body-image-self-esteem-erasmus-youth-workers-mobility-italy",
  "resilient-transitions-toolkit",
] as const;

export const isProjectNews = (slug: string) => newsSlugs.some(value => value === slug);

export function projectImage(url: string | null | undefined) {
  if (!url) return "";
  if (url.startsWith("https://gxpvlpintkerbikxydze.supabase.co/storage/v1/object/public/site-media/body-image-self-esteem/")) {
    const day = url.match(/\/(1|2|3|5|65)%20DAY\.jpg$/i)?.[1];
    if (day) return "/projects/body-image/day-" + (day === "65" ? "6" : day) + ".jpg";
  }
  return url;
}
