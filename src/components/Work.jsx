import Link from "next/link";
import { FiArrowDown, FiArrowUpRight, FiPlus } from "react-icons/fi";
import { projects } from "@/data/content";
import ArchiveList from "./ArchiveList";
import ProjectPlate from "./ProjectPlate";
import ProjectTitle from "./ProjectTitle";

const featured = projects.filter((project) => project.featured);
const archive = projects.filter((project) => !project.featured);

export default function Work() {
  return (
    <>
      <section
        id="work"
        data-scene="Project index"
        data-form="index"
        className="scene paper work-index"
        aria-labelledby="work-title"
      >
        <div className="wrap index-spread">
          <header>
            <p className="folio-label">
              <i /> Project index
            </p>
            <h2 className="display" id="work-title">
              Selected <br />
              work.
            </h2>
            <a href={"#show-" + featured[0].slug} className="text-link">
              Enter the exhibition <FiArrowDown />
            </a>
          </header>
          <div>
            <nav aria-label="Featured project index">
              <ol>
                {featured.map((p, i) => (
                  <li key={p.slug}>
                    <a href={"#show-" + p.slug}>
                      <span className="label">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <strong>{p.title}</strong>
                      <small>{p.kind}</small>
                      <FiArrowDown />
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <details id="archive" className="archive-fold">
              <summary>
                Full archive{" "}
                <span>
                  {archive.length} projects <FiPlus />
                </span>
              </summary>
              <ArchiveList projects={archive} />
            </details>
          </div>
        </div>
      </section>
      {featured.map((p, i) => (
        <section
          key={p.slug}
          id={"show-" + p.slug}
          data-scene={p.title}
          data-form={i % 2 ? "reverse" : "plate"}
          data-project={p.slug}
          className="scene showcase"
          aria-labelledby={"title-" + p.slug}
        >
          <div className="wrap exhibit-layout">
            <div className="exhibit-nav">
              <a href="#work">← Project index</a>
              <span>
                Selected work{" "}
                <b>
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(featured.length).padStart(2, "0")}
                </b>
              </span>
            </div>
            <div className="exhibit-body">
              <header className="exhibit-copy">
                <p className="folio-label">
                  <i /> {p.kind} / {p.year}
                </p>
                <ProjectTitle as="h2" id={"title-" + p.slug} title={p.title} />
                <p className="exhibit-deck">{p.tagline}</p>
                <Link href={"/work/" + p.slug} className="text-link">
                  Read case study <FiArrowUpRight />
                </Link>
              </header>
              <Link
                href={"/work/" + p.slug}
                className="plate-link"
                aria-label={"Open " + p.title + " case study"}
              >
                <ProjectPlate project={p} />
              </Link>
            </div>
            <div className="exhibit-tail">
              <p>{p.tags.slice(0, 4).join("  /  ")}</p>
              <a
                href={
                  featured[i + 1] ? "#show-" + featured[i + 1].slug : "#about"
                }
              >
                {featured[i + 1]?.title ?? "About Xander"} <FiArrowDown />
              </a>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
