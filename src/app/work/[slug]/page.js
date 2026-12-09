import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectPlate from "@/components/ProjectPlate";
import { FiArrowUpRight } from "react-icons/fi";
import { projects } from "@/data/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.title} — ${project.kind}`;
  return {
    title,
    description: `${project.tagline} ${project.approach}`.slice(0, 200),
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/work/${project.slug}`,
      title,
      description: project.tagline,
      images: [project.preview ?? project.logo ?? project.image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.tagline,
      images: [project.preview ?? project.logo ?? project.image],
    },
  };
}

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.slug === slug);
  if (i === -1) notFound();
  const project = projects[i];
  const next = projects[(i + 1) % projects.length];
  const { links } = project;

  return (
    <article className="case-study">
      <header className="wrap case-head">
        <div className="case-navline">
          <Link href="/#work">← Project index</Link>
          <span>
            Case study {String(i + 1).padStart(2, "0")} / {projects.length}
          </span>
        </div>
        <div className="case-cover">
          <div>
            <p className="folio-label">
              <i /> {project.kind} / {project.year}
            </p>
            <h1 className="display case-title">{project.title}</h1>
            <p className="case-tagline">{project.tagline}</p>
            {project.status && <p className="case-status">{project.status}</p>}
          </div>
          <ProjectPlate
            project={project}
            sizes="(min-width: 900px) 48vw, 95vw"
            priority
            className="case-art"
          />
        </div>
      </header>
      <div className="paper case-paper">
        <div className="wrap grid gap-12 py-16 sm:py-24 lg:grid-cols-12">
          <dl className="space-y-6 lg:col-span-3">
            {project.metric && (
              <div>
                <dt className="label">Outcome</dt>
                <dd className="mt-1">
                  <span className="display block text-5xl">
                    {project.metric.value}
                  </span>
                  <span className="text-muted">{project.metric.label}</span>
                </dd>
              </div>
            )}
            <div>
              <dt className="label">Built with</dt>
              <dd className="mt-1">{project.tags.join(", ")}</dd>
            </div>
            {links && (
              <div>
                <dt className="label">Links</dt>
                <dd className="mt-1 flex flex-col items-start gap-1">
                  {links.live && (
                    <a
                      href={links.live}
                      target="_blank"
                      rel="noopener"
                      className="link"
                    >
                      Live site
                      <span aria-hidden className="arrow arrow-ne">
                        {" "}
                        ↗
                      </span>
                    </a>
                  )}
                  {links.code && (
                    <a
                      href={links.code}
                      target="_blank"
                      rel="noopener"
                      className="link"
                    >
                      Source on GitHub
                      <span aria-hidden className="arrow arrow-ne">
                        {" "}
                        ↗
                      </span>
                    </a>
                  )}
                </dd>
              </div>
            )}
          </dl>

          <div className="lg:col-span-7 lg:col-start-5">
            <h2 className="folio-label">
              <i /> Overview
            </h2>
            <p className="prose-measure mt-4 text-xl leading-relaxed">
              {project.approach}
            </p>

            {project.aside && (
              <blockquote className="case-quote">{project.aside}</blockquote>
            )}
            {project.highlights?.length > 0 && (
              <>
                <h2 className="folio-label mt-14">
                  <i /> Engineering decisions
                </h2>
                <ol className="mt-4 border-t border-line">
                  {project.highlights.map((h, n) => (
                    <li
                      key={h}
                      className="grid grid-cols-[2.5rem_1fr] border-b border-line py-5"
                    >
                      <span className="label pt-1">
                        {String(n + 1).padStart(2, "0")}
                      </span>
                      <span className="text-lg">{h}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>
      </div>
      <nav aria-label="Next project" className="carbon">
        <Link
          href={`/work/${next.slug}`}
          className="wrap group flex items-baseline justify-between gap-6 py-12 sm:py-16"
        >
          <span className="label">Next project</span>
          <span className="display text-4xl transition-colors group-hover:text-ice sm:text-7xl">
            {next.title}{" "}
            <FiArrowUpRight className="inline" aria-hidden="true" />
          </span>
        </Link>
      </nav>
    </article>
  );
}
