"use client";
import PublicHeader from "./PublicHeader";
import PublicFooter from "./PublicFooter";
import useLanguage from "../lib/useLanguage";
import type { ContentRow } from "../lib/contentData";
import { projectImage } from "../lib/projectNews";

export default function ContentListing({
  kind,
  rows,
  error,
  news = false,
}: {
  kind: "articles" | "projects";
  rows: ContentRow[];
  error: boolean;
  news?: boolean;
}) {
  const lang = useLanguage();
  const english = lang === "en";
  const project = kind === "projects";

  return (
    <main className="inner-page">
      <PublicHeader />
      <section className={`catalog-hero ${project ? "project-catalog" : "article-catalog"}`}>
        <span>{news ? (english ? "NEWS" : "NAUJIENOS") : project ? (english ? "02 / PROJECTS" : "02 / PROJEKTAI") : "03 / STRAIPSNIAI"}</span>
        <h1>
          {news ? <>ASTA <em>{english ? "news." : "naujienos."}</em></> : project ? (
            <>{english ? "Projects that connect" : "Darbai, kurie juda"} <em>{english ? "Europe." : "per Europą."}</em></>
          ) : (
            <>Žinios, kurios padeda <em>veikti.</em></>
          )}
        </h1>
        <p>
          {news ? (english ? "Updates from our Erasmus+ projects and learning activities." : "Naujienos iš mūsų Erasmus+ projektų ir mokymų.") : project
            ? english
              ? "Ongoing and completed Erasmus+ projects, youth exchanges and training initiatives."
              : "Vykdomi ir įgyvendinti Erasmus+ projektai, jaunimo mainai bei mokymų iniciatyvos."
            : "Praktinės įžvalgos apie karjerą, skaitmeninį pasaulį, tvarumą ir įtrauktį."}
        </p>
      </section>
      <section className="catalog-list">
        {error ? (
          <p role="alert">{english ? "Unable to load content. Please try again later." : "Nepavyko įkelti turinio. Bandykite dar kartą vėliau."}</p>
        ) : rows.length === 0 ? (
          <p>{english ? "No published content yet." : "Publikuoto turinio dar nėra."}</p>
        ) : (
          rows.map((row, index) => (
            <a
              href={`/${news ? "naujienos" : project ? "projektai" : "straipsniai"}/${row.slug}`}
              key={row.id}
              className={`catalog-card ${row.image_url ? "has-image" : ""}`}
            >
              {row.image_url && <img className="catalog-card-image" src={projectImage(row.image_url)} alt="" />}
              <div>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{project ? row.programme || "PROJEKTAS" : "ĮŽVALGOS"}</b>
              </div>
              <div>
                <time>
                  {project
                    ? row.project_year
                    : row.published_at
                      ? new Date(row.published_at).getFullYear()
                      : ""}
                </time>
                <h2>{row[`title_${lang}`] || row.title_lt}</h2>
                <p>{row[`${project ? "summary" : "excerpt"}_${lang}`] || (project ? row.summary_lt : row.excerpt_lt)}</p>
              </div>
              <i>↗</i>
            </a>
          ))
        )}
      </section>
      <PublicFooter />
    </main>
  );
}
