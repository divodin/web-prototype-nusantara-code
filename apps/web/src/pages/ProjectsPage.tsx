import { ideas, projects, site } from "@ncode/content";
import type { IdeaItem, ProjectItem, ProjectStatus } from "@ncode/content";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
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

type StatusFilter = ProjectStatus | "semua";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "semua", label: "Semua status" },
  { value: "berjalan", label: "Berjalan" },
  { value: "uji-coba", label: "Uji coba" },
  { value: "selesai", label: "Selesai" },
];

const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  berjalan: "Berjalan",
  "uji-coba": "Uji coba",
  selesai: "Selesai",
};

const IDEA_STAGE_LABEL: Record<IdeaItem["stage"], string> = {
  usulan: "Usulan baru",
  "cari-tim": "Mencari tim",
  dibangun: "Sedang dibangun",
  "naik-proyek": "Naik jadi proyek",
};

const newIdeaUrl = safeHttpsUrl(`${site.repoUrl}/issues/new/choose`);

export function ProjectsPage() {
  const [status, setStatus] = useState<StatusFilter>("semua");
  const [stack, setStack] = useState("semua");
  const statusResetRef = useRef<HTMLButtonElement>(null);

  usePageMeta(
    "Proyek & Ide Komunitas | Nusantara Code",
    "Lihat proyek yang sedang dibangun komunitas Nusantara Code, siapa yang terlibat, teknologi yang dipakai, serta ide yang masih terbuka untuk dikerjakan bersama."
  );

  const stacks = useMemo(
    () =>
      Array.from(new Set(projects.flatMap((project) => project.stack))).sort(
        (a, b) => a.localeCompare(b, "id")
      ),
    []
  );

  const visibleProjects = useMemo(
    () =>
      projects.filter((project) => {
        const statusMatch = status === "semua" || project.status === status;
        const stackMatch = stack === "semua" || project.stack.includes(stack);

        return statusMatch && stackMatch;
      }),
    [status, stack]
  );

  const boardIdeas = useMemo(
    () => ideas.filter((idea) => idea.stage !== "naik-proyek"),
    []
  );

  const resetFilters = () => {
    setStatus("semua");
    setStack("semua");
    statusResetRef.current?.focus();
  };

  return (
    <div className="projects-page">
      <main>
        <section className="rm-hero" aria-labelledby="projects-title">
          <div className="rm-hero__bg" aria-hidden="true" />

          <SiteHeader variant="projects" />

          <h1 className="rm-hero__title" id="projects-title">
            Ide terbuka, proyek yang sedang dibangun.
          </h1>
          <p className="rm-hero__sub">
            Lihat apa yang dikerjakan komunitas, siapa saja di dalamnya, dan
            teknologi yang dipakai. Ide yang belum menemukan tim juga terbuka
            untuk kamu.
          </p>
        </section>

        <div className="projects-body">
          <section
            className="projects-section"
            id="proyek-berjalan"
            aria-labelledby="projects-running-title"
          >
            <div className="projects-section__head">
              <div>
                <p className="eyebrow">Proyek berjalan</p>
                <h2
                  className="projects-section__title"
                  id="projects-running-title"
                >
                  Karya yang sedang dibangun.
                </h2>
                <p className="projects-section__desc">
                  Status dan stack diperbarui lewat pull request supaya semua
                  orang melihat kondisi yang sebenarnya, bukan janji kosong.
                </p>
              </div>
              <p className="projects-count">
                {projects.length} proyek terdaftar
              </p>
            </div>

            <div className="projects-filters">
              <div className="filter-row">
                <span className="filter-label" id="status-filter-label">
                  Status
                </span>
                <div
                  className="filter-chips"
                  role="group"
                  aria-labelledby="status-filter-label"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <button
                      className="filter-chip"
                      type="button"
                      key={option.value}
                      ref={option.value === "semua" ? statusResetRef : undefined}
                      aria-pressed={status === option.value}
                      onClick={() => setStatus(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-row">
                <span className="filter-label" id="stack-filter-label">
                  Teknologi
                </span>
                <div
                  className="filter-chips"
                  role="group"
                  aria-labelledby="stack-filter-label"
                >
                  <button
                    className="filter-chip"
                    type="button"
                    aria-pressed={stack === "semua"}
                    onClick={() => setStack("semua")}
                  >
                    Semua teknologi
                  </button>
                  {stacks.map((item) => (
                    <button
                      className="filter-chip"
                      type="button"
                      key={item}
                      aria-pressed={stack === item}
                      onClick={() => setStack(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p className="projects-result" role="status">
              Menampilkan {visibleProjects.length} dari {projects.length} proyek.
            </p>

            {visibleProjects.length > 0 ? (
              <ul className="project-grid">
                {visibleProjects.map((project) => (
                  <ProjectCard key={project.slug} project={project} />
                ))}
              </ul>
            ) : (
              <div className="projects-empty">
                <h3>Belum ada proyek dengan filter ini.</h3>
                <p>
                  Coba reset filter, atau ajukan ide lewat repository komunitas
                  bila topik yang kamu cari belum ada.
                </p>
                <button
                  className="button-link button-link--secondary"
                  type="button"
                  onClick={resetFilters}
                >
                  Reset filter
                </button>
              </div>
            )}
          </section>

          <section
            className="projects-section"
            id="papan-ide"
            aria-labelledby="ideas-title"
          >
            <div className="projects-section__head">
              <div>
                <p className="eyebrow">Papan ide</p>
                <h2 className="projects-section__title" id="ideas-title">
                  Gagasan yang sedang tumbuh.
                </h2>
                <p className="projects-section__desc">
                  Setiap ide mencantumkan masalah nyata, solusi awal, dan peran
                  yang dibutuhkan. Ide yang sudah punya versi awal menampilkan
                  progres dan tautan untuk langsung mencobanya.
                </p>
              </div>
              <p className="projects-count">{boardIdeas.length} ide terbuka</p>
            </div>

            {boardIdeas.length > 0 ? (
              <ul className="idea-grid">
                {boardIdeas.map((idea) => (
                  <IdeaCard key={idea.slug} idea={idea} />
                ))}
              </ul>
            ) : (
              <div className="projects-empty">
                <h3>Papan ide masih kosong.</h3>
                <p>
                  Saat ini belum ada ide yang dibuka untuk umum. Kamu bisa
                  menjadi yang pertama mengusulkan lewat repository.
                </p>
              </div>
            )}

            <div className="ideas-cta">
              <div>
                <h3>Punya masalah yang layak dikerjakan?</h3>
                <p>
                  Tulis ide singkat di issue repository. Sertakan masalah,
                  solusi awal, dan peran yang kamu butuhkan.
                </p>
              </div>
              {newIdeaUrl ? (
                <a
                  className="button-link button-link--primary"
                  href={newIdeaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ajukan ide baru
                  <span className="external-domain">{urlHost(newIdeaUrl)}</span>
                </a>
              ) : null}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter variant="roadmap" />
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <li className="project-card">
      <div className="project-card__top">
        <span className={`status-badge status-badge--${project.status}`}>
          {PROJECT_STATUS_LABEL[project.status]}
        </span>
        <span className="project-card__updated">
          Diperbarui {formatDateId(project.updatedAt)}
        </span>
      </div>

      <h3 className="project-card__title">
        <Link to={`/proyek/${project.slug}`}>{project.title}</Link>
      </h3>
      <p className="project-card__summary">{project.summary}</p>

      <div className="project-progress">
        <div className="project-progress__head">
          <span className="info-label">Progres</span>
          <span className="project-progress__value">{project.progress}%</span>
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
      </div>

      <StackList
        names={project.stack}
        label={`Teknologi ${project.title}`}
      />

      <p className="project-card__team">
        <span className="info-label">Kontributor</span>
        {project.contributors.map((contributor) => contributor.name).join(", ")}
      </p>

      <Link className="project-card__cta" to={`/proyek/${project.slug}`}>
        Lihat detail proyek
      </Link>
    </li>
  );
}

function IdeaCard({ idea }: { idea: IdeaItem }) {
  const discussionUrl = safeHttpsUrl(idea.discussionUrl);
  const proposerProfile = githubProfileUrl(idea.proposer.github);

  return (
    <li className="idea-card" id={`ide-${idea.slug}`}>
      <div className="idea-card__top">
        <span className={`status-badge status-badge--stage-${idea.stage}`}>
          {IDEA_STAGE_LABEL[idea.stage]}
        </span>
      </div>

      <h3 className="idea-card__title">{idea.title}</h3>

      {typeof idea.progress === "number" ? (
        <div className="project-progress">
          <div className="project-progress__head">
            <span className="info-label">Progres pembuatan</span>
            <span className="project-progress__value">{idea.progress}%</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label={`Progres ${idea.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={idea.progress}
          >
            <span
              className="progress-track__fill"
              style={{ width: `${idea.progress}%` }}
            />
          </div>
        </div>
      ) : null}

      {idea.previewUrl ? (
        <p className="idea-card__preview">
          <span className="info-label">Versi awal</span>
          <span>Sudah bisa dipakai, fiturnya masih bertahap.</span>
          <Link to={idea.previewUrl}>Buka Playground →</Link>
        </p>
      ) : null}

      <div className="idea-card__block">
        <span className="info-label">Masalah</span>
        <p>{idea.problem}</p>
      </div>

      <div className="idea-card__block">
        <span className="info-label">Solusi awal</span>
        <p>{idea.proposedSolution}</p>
      </div>

      <div className="idea-card__block">
        <span className="info-label">Peran dicari</span>
        <ul
          className="tag-list"
          aria-label={`Peran yang dicari untuk ${idea.title}`}
        >
          {idea.neededRoles.map((role) => (
            <li key={role}>{role}</li>
          ))}
        </ul>
      </div>

      {idea.suggestedStack && idea.suggestedStack.length > 0 ? (
        <div className="idea-card__block">
          <span className="info-label">Usulan stack</span>
          <StackList
            names={idea.suggestedStack}
            label={`Usulan teknologi untuk ${idea.title}`}
          />
        </div>
      ) : null}

      <div className="idea-card__footer">
        <p className="idea-card__by">
          Diusulkan oleh {idea.proposer.name}
          {proposerProfile ? (
            <>
              {" · "}
              <a
                href={proposerProfile}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{idea.proposer.github}
              </a>
            </>
          ) : null}
        </p>

        {discussionUrl ? (
          <a
            className="idea-card__link"
            href={discussionUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka diskusi
            <span className="external-domain">{urlHost(discussionUrl)}</span>
          </a>
        ) : (
          <p className="idea-card__note">Ruang diskusi belum dibuka.</p>
        )}
      </div>
    </li>
  );
}
