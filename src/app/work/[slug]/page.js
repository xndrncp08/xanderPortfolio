import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectPlate from "@/components/ProjectPlate";
import ProjectTitle from "@/components/ProjectTitle";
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
    <article className="case-study" data-project={slug}>
      <header
        id="cover"
        data-project={slug}
        data-scene={project.title}
        data-form="plate"
        className="scene showcase"
      >
        <div className="wrap exhibit-layout">
          <div className="exhibit-nav">
            <Link href="/#work">← Project index</Link>
            <span>
              Case study{" "}
              <b>
                {String(i + 1).padStart(2, "0")} / {projects.length}
              </b>
            </span>
          </div>
          <div className="exhibit-body">
            <div className="exhibit-copy">
              <p className="folio-label">
                <i /> {project.kind} / {project.year}
              </p>
              <ProjectTitle as="h1" title={project.title} />
              <p className="exhibit-deck">{project.tagline}</p>
              {project.status && (
                <p className="case-status">{project.status}</p>
              )}
            </div>
            <a
              className="plate-link"
              href={project.preview ?? project.image ?? project.logo}
              aria-label={`View full-size ${project.title} artwork`}
            >
              <ProjectPlate project={project} priority />
            </a>
          </div>
          <div className="exhibit-tail">
            <a href="#notes">Read project notes ↓</a>
            {project.featured && (
              <Link href={"/#show-" + slug}>Back to exhibit ↗</Link>
            )}
          </div>
        </div>
      </header>
      <section
        id="notes"
        aria-labelledby="overview-title"
        data-scene="Project notes"
        data-form="index"
        className="scene paper case-paper"
      >
        <div className="wrap grid gap-12 py-16 sm:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:col-start-5 lg:row-start-1">
            <h2 id="overview-title" className="display notes-title">
              Project notes.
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
          <dl className="space-y-6 border-t border-line pt-6 lg:col-span-3 lg:col-start-1 lg:row-start-1">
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
        </div>
      </section>
      <nav aria-label="Next project" className="carbon">
        <Link href={`/work/${next.slug}`} className="wrap next-project group">
          <span className="label">Next project</span>
          <span className="display next-project-title transition-colors group-hover:text-ice">
            {next.title}{" "}
            <FiArrowUpRight className="inline" aria-hidden="true" />
          </span>
        </Link>
      </nav>
    </article>
  );
}
