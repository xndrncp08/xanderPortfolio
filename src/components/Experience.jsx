import Link from "next/link";
import { education, experience, path } from "@/data/content";

export default function Experience() {
  return (
    <section
      id="experience"
      data-scene="Fieldwork"
      data-form="index"
      className="scene experience-section paper"
      aria-labelledby="experience-title"
    >
      <div className="wrap career-spread">
        <div>
          <p className="folio-label">
            <i /> Experience &amp; education
          </p>
          <h2 className="display" id="experience-title">
            Fieldwork.
          </h2>
          <blockquote className="field-quote">
            “Still in daily use, and I still answer when it misbehaves.”
          </blockquote>
          <Link className="text-link" href="/work/bmr-pharmacy">
            BMR Pharmacy case study ↗
          </Link>
        </div>
        <div>
          <ol className="career-list">
            {[...experience, ...education].map((item) => (
              <li key={item.org}>
                <p className="label">
                  {item.period} / {item.place}
                </p>
                <h3>{item.org}</h3>
                <p className="career-role">{item.title}</p>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
          <details className="personal-fold">
            <summary>
              Full timeline <b>+</b>
            </summary>
            <ol className="timeline">
              {path.map((step) => (
                <li key={step.title}>
                  <span className="label">{step.date}</span>
                  <div>
                    <h4>{step.title}</h4>
                    <p>{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        </div>
      </div>
    </section>
  );
}
