"use client";
import MarkdownContent from "./MarkdownContent";
import PublicHeader from "./PublicHeader";
import PublicFooter from "./PublicFooter";
import useLanguage from "../lib/useLanguage";
import type { ContentRow, ContentKind } from "../lib/contentData";
import { projectImage } from "../lib/projectNews";

export default function ContentDetail({
  kind,
  item,
  error,
  news = false,
}: {
  kind: ContentKind;
  item: ContentRow | null;
  error: boolean;
  news?: boolean;
}) {
  const lang = useLanguage();
  const english = lang === "en";
  const project = kind === "projects";
  const back = news ? "/naujienos" : project ? "/projektai" : "/straipsniai";

  if (!item || error) {
    return (
      <main className="inner-page">
        <PublicHeader />
        <section className="catalog-list" aria-live="polite">
          <h1>{error ? (english ? "Unable to load content" : "Nepavyko įkelti turinio") : english ? "Content not found" : "Įrašas nerastas"}</h1>
          {error && <p>{english ? "Please try again later." : "Bandykite dar kartą vėliau."}</p>}
          <a href={back}>← {english ? "Back to the list" : "Grįžti į sąrašą"}</a>
        </section>
        <PublicFooter />
      </main>
    );
  }

  const title = String(item[`title_${lang}`] || item.title_lt || "");
  const intro = String(item[`${project ? "summary" : "excerpt"}_${lang}`] || item[project ? "summary_lt" : "excerpt_lt"] || "");
  const body = String(item[`${project ? "description" : "content"}_${lang}`] || item[project ? "description_lt" : "content_lt"] || "");
  const gallery = String(item.gallery_urls || "")
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter((url) => url.startsWith("https://"));

  return (
    <main className="inner-page">
      <PublicHeader />
      <article className="detail-new">
        <a className="back-link" href={back}>
          ← {news ? (english ? "All news" : "Visos naujienos") : project ? (english ? "All projects" : "Visi projektai") : english ? "All articles" : "Visi straipsniai"}
        </a>
        <header>
          <span>{project ? String(item.programme || "PROJEKTAS") : "CONSUST ĮŽVALGOS"}</span>
          <h1>{title}</h1>
          <p>{intro}</p>
          {project && (
            <div className="detail-facts">
              {item.project_year && <div><small>{english ? "YEAR" : "METAI"}</small><strong>{item.project_year}</strong></div>}
              {item.project_code && <div><small>{english ? "PROJECT" : "PROJEKTAS"}</small><strong>{item.project_code}</strong></div>}
            </div>
          )}
        </header>
        {item.image_url && <figure className="detail-cover"><img src={projectImage(item.image_url)} alt={title} /></figure>}
        <section className="detail-body">
          <aside><i>✦</i><span>{project ? (english ? "LEARN · CREATE · ACT" : "MOKOMĖS · KURIAME · VEIKIAME") : english ? "KNOWLEDGE · EXPERIENCE · DIRECTION" : "ŽINIOS · PATIRTIS · KRYPTIS"}</span></aside>
          <div><MarkdownContent text={body} /></div>
        </section>
        {project && gallery.length > 0 && (
          <section className="project-gallery" aria-label={english ? "Project photo gallery" : "Projekto nuotraukų galerija"}>
            <h2>{english ? "A week in Italy" : "Savaitė Italijoje"}</h2>
            <div>
              {gallery.map((url, index) => (
                <figure key={url}>
                  <img src={projectImage(url)} loading="lazy" alt={`${title} — ${english ? "day" : "diena"} ${[1, 2, 3, 5, 6][index] || index + 1}`} />
                  <figcaption>{english ? "Day" : "Diena"} {[1, 2, 3, 5, 6][index] || index + 1}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
        <section className="detail-cta">
          <h2>{english ? "Have an idea for a joint project?" : "Turite idėją bendram projektui?"}</h2>
          <a href="/kontaktai">{english ? "Get in touch ↗" : "Susisiekime ↗"}</a>
        </section>
      </article>
      <PublicFooter />
    </main>
  );
}
