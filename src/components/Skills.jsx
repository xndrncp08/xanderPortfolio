import { skills } from "@/data/content";
export default function Skills() {
  return (
    <section
      id="skills"
      className="skills-section paper"
      aria-labelledby="skills-title"
    >
      <div className="wrap career-spread">
        <div>
          <p className="folio-label">
            <i /> Skills
          </p>
          <h2 className="display" id="skills-title">
            Toolkit.
          </h2>
        </div>
        <dl className="skill-index">
          {skills.map((s) => (
            <div key={s.group}>
              <dt>{s.group}</dt>
              <dd>{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
