import Link from "next/link";
import { skills, projects } from "@/data/content";
export default function Skills() {
  return (
    <section
      id="skills"
      data-scene="Engineering practice"
      data-form="practice"
      className="scene skills-section"
      aria-labelledby="skills-title"
    >
      <div className="wrap career-spread">
        <div>
          <p className="folio-label">
            <i /> Skills
          </p>
          <h2 className="display" id="skills-title">
            Engineering
            <br />
            practice.
          </h2>
        </div>
        <div>
          <ol className="practice-list">
            {[
              ["barya", "One ledger, two clients"],
              ["resoniq", "From waveform to amp settings"],
              ["swarm", "A reproducible simulation"],
            ].map(([slug, title]) => {
              const project = projects.find((p) => p.slug === slug);
              return (
                <li key={slug}>
                  <Link href={"/work/" + slug}>
                    <span className="label">{project.title} ↗</span>
                    <h3>{title}</h3>
                    <p>{project.highlights[0]}</p>
                  </Link>
                </li>
              );
            })}
          </ol>
          <details className="personal-fold">
            <summary>
              Full toolkit <b>+</b>
            </summary>
            <dl className="skill-index">
              {skills.map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd>{s.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </section>
  );
}
