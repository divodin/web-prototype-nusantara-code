import { findProject, ideas, site } from "@ncode/content";
import type { ProjectStatus } from "@ncode/content";
import { Link, useParams } from "react-router-dom";
import { SiteFooter } from "../components/layout/SiteFooter";
import { SiteHeader } from "../components/layout/SiteHeader";
import { StackList } from "../components/StackList";
import { usePageMeta } from "../hooks/usePageMeta";
import {
  formatDateId,
  githubProfileUrl,
  safeHttpsUrl,
  urlHost,
} from "../lib/display";
import { NotFoundPage } from "./NotFoundPage";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  berjalan: "Berjalan",
  "uji-coba": "Uji coba",
  selesai: "Selesai",
};

const newIdeaUrl = safeHttpsUrl(`${site.repoUrl}/issues/new/choose`);

export function ProjectDetailPage() {
  const { slug } = useParams();
  const project = findProject(slug);

  usePageMeta(
    project
      ? `${project.title} | Proyek Nusantara Code`
      : "Proyek tidak ditemukan | Nusantara Code",
    project?.summary
  );

  if (!project) {
    return <NotFoundPage />;
  }

  const repoUrl = safeHttpsUrl(project.repoUrl);
  const demoUrl = safeHttpsUrl(project.demoUrl);
  const originIdea = project.originIdeaSlug
    ? ideas.find((idea) => idea.slug === project.originIdeaSlug)
    : undefined;

  return (
    <div className="projects-page">
      <main>
        <section className="rm-hero" aria-labelledby="project-title">
          <div className="rm-hero__bg" aria-hidden="true" />

          <SiteHeader variant="projects" />

          <h1 className="rm-hero__title" id="project-title">
            {project.title}
          </h1>
          <p className="rm-hero__sub">{project.summary}</p>
        </section>

        <div className="project-detail__body">
          <article className="project-detail__main">
            <Link className="project-back" to="/proyek">
              ← Kembali ke semua proyek
            </Link>

            <div className="project-detail__meta">
              <span className={`status-badge status-badge--${project.status}`}>
                {STATUS_LABEL[project.status]}
              </span>
              <span className="project-detail__updated">
                Diperbarui {formatDateId(project.updatedAt)}
              </span>
            </div>

            {project.description.map((paragraph) => (
              <p className="project-detail__text" key={paragraph}>
                {paragraph}
              </p>
            ))}

            <section
              className="project-detail__section"
              aria-labelledby="project-contributors-title"
            >
              <h2 id="project-contributors-title">Tim yang mengerjakan</h2>
              <ul className="contributor-list">
                {project.contributors.map((contributor) => {
                  const profile = githubProfileUrl(contributor.github);

                  return (
                    <li className="contributor-item" key={contributor.name}>
                      <span className="contributor-item__name">
                        {contributor.name}
                      </span>
                      <span className="contributor-item__role">
                        {contributor.role}
                      </span>
                      {profile ? (
                        <a
                          className="contributor-item__link"
                          href={profile}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          @{contributor.github}
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section
              className="project-detail__section"
              aria-labelledby="project-progress-title"
            >
              <div className="project-progress__head">
                <h2 id="project-progress-title">Progres pengerjaan</h2>
                <span className="project-progress__value">
                  {project.progress}%
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label={`Progres ${project.title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={project.progress}
              >
                <span
                  className="progress-track__fill"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <p className="project-detail__text">
                Angka ini merangkum fitur inti yang sudah bisa dicoba publik.
                Sisanya masih dalam rencana dan belum kami klaim selesai.
              </p>

              <h3 className="project-detail__subtitle">
                Fitur yang belum tersedia
              </h3>
              <ul className="missing-list">
                {project.missingFeatures.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>

            <section
              className="project-detail__section"
              aria-labelledby="project-stack-title"
            >
              <h2 id="project-stack-title">Teknologi yang dipakai</h2>
              <StackList
                names={project.stack}
                label={`Teknologi ${project.title}`}
              />
            </section>

            {project.playgroundUrl ? (
              <section
                className="project-detail__section"
                aria-labelledby="project-playground-title"
              >
                <h2 id="project-playground-title">Coba versi awalnya</h2>
                <p className="project-detail__text">
                  Editor HTML, CSS, dan JavaScript sudah bisa dibuka langsung
                  di browser. Fiturnya masih terbatas dan kode belum tersimpan
                  di server.
                </p>
                <Link
                  className="button-link button-link--secondary"
                  to={project.playgroundUrl}
                >
                  Buka Playground
                </Link>
              </section>
            ) : null}

            {originIdea ? (
              <section
                className="project-detail__section"
                aria-labelledby="project-origin-title"
              >
                <h2 id="project-origin-title">Berawal dari ide</h2>
                <p className="project-detail__text">
                  Proyek ini dikembangkan dari usulan komunitas di papan ide.
                </p>
                <Link
                  className="project-detail__origin"
                  to={`/proyek#ide-${originIdea.slug}`}
                >
                  {originIdea.title}
                </Link>
              </section>
            ) : null}
          </article>

          <aside className="project-detail__side">
            <div className="side-card">
              <h2 className="side-card__title">Akses proyek</h2>

              <div className="side-card__actions">
                {repoUrl ? (
                  <a
                    className="button-link button-link--primary"
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka Repository
                    <span className="external-domain">{urlHost(repoUrl)}</span>
                  </a>
                ) : (
                  <p className="side-card__note">
                    Repository untuk proyek ini belum tersedia.
                  </p>
                )}

                {demoUrl ? (
                  <a
                    className="button-link button-link--secondary"
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka Demo
                    <span className="external-domain">{urlHost(demoUrl)}</span>
                  </a>
                ) : (
                  <p className="side-card__note">
                    Demo belum tersedia. Ikuti repository untuk melihat
                    perkembangannya.
                  </p>
                )}
              </div>

              <div className="side-card__row">
                <span className="side-card__label">Status pengerjaan</span>
                <span>{STATUS_LABEL[project.status]}</span>
              </div>

              <div className="side-card__row">
                <span className="side-card__label">Terakhir diperbarui</span>
                <span>{formatDateId(project.updatedAt)}</span>
              </div>
            </div>

            <div className="side-card side-card--soft">
              <h2 className="side-card__title">Ingin ikut mengerjakan?</h2>
              <p className="side-card__note">
                Buka diskusi di repository untuk menawarkan bantuan, atau ajukan
                ide baru bila kamu punya masalah lain yang ingin diselesaikan
                bareng.
              </p>
              {newIdeaUrl ? (
                <a
                  className="button-link button-link--secondary"
                  href={newIdeaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ajukan ide baru
                  <span className="external-domain">{urlHost(newIdeaUrl)}</span>
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter variant="roadmap" />
    </div>
  );
}
