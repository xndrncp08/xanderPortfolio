import Link from "next/link";
import { FiArrowUpRight, FiPlus } from "react-icons/fi";
import { projects } from "@/data/content";
import ArchiveList from "./ArchiveList";
import ProjectPlate from "./ProjectPlate";

export default function Work() {
  const featured = projects.filter((p) => p.featured);
  const archive = projects.filter((p) => !p.featured);
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="work-section paper"
    >
      <div className="wrap">
        <header className="work-heading">
          <div>
            <p className="folio-label">
              <i /> Project index
            </p>
            <h2 className="display" id="work-title">
              Selected work<span>.</span>
            </h2>
          </div>
          <span className="work-count">
            {String(featured.length).padStart(2, "0")} case studies
          </span>
        </header>
        <div className="chapters">
          {featured.map((p, i) => (
            <details
              name="featured-work"
              key={p.slug}
              open={i === 0}
              className="chapter"
            >
              <summary>
                <span className="chapter-num">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{p.title}</h3>
                <span className="chapter-kind">{p.kind}</span>
                <FiPlus aria-hidden="true" />
              </summary>
              <div className="chapter-body">
                <div className="chapter-copy">
                  <p className="label">
                    {p.kind} / {p.year}
                  </p>
                  <p className="chapter-deck">{p.tagline}</p>
                  <p className="chapter-stack">
                    {p.tags.slice(0, 4).join(" · ")}
                  </p>
                  <Link className="case-link" href={"/work/" + p.slug}>
                    Read case study <FiArrowUpRight />
                  </Link>
                </div>
                <Link
                  className="chapter-plate"
                  aria-label={"Open " + p.title + " case study"}
                  href={"/work/" + p.slug}
                >
                  <ProjectPlate
                    project={p}
                    sizes="(min-width: 850px) 52vw, 92vw"
                    className="aspect-[2/1]"
                  />
                </Link>
              </div>
            </details>
          ))}
        </div>
        <details id="archive" className="archive-fold">
          <summary>
            Full archive{" "}
            <span>
              {archive.length} more projects <FiPlus />
            </span>
          </summary>
          <ArchiveList projects={archive} />
        </details>
      </div>
    </section>
  );
}
