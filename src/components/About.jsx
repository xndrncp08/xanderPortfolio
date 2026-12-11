import Image from "next/image";
import { interests, profile, story } from "@/data/content";
import Strings from "./Strings";

export default function About() {
  return (
    <section
      id="about"
      data-scene="About Xander"
      data-form="portrait"
      className="scene about-section"
      aria-labelledby="about-title"
    >
      <div className="wrap">
        <p className="folio-label">
          <i /> About Xander
        </p>
        <div className="about-spread">
          <figure>
            <div className="portrait-frame">
              <Image
                src={profile.gradPhoto}
                alt="Xander outside Heritage Hall holding his SAIT graduation cap"
                fill
                sizes="(min-width: 800px) 36vw, 88vw"
                className="object-cover object-[50%_34%]"
              />
            </div>
            <div className="portrait-inset">
              <Image
                src={profile.photo}
                alt="Portrait of Xander outdoors"
                fill
                sizes="(min-width: 800px) 12vw, 24vw"
                className="object-cover"
              />
            </div>
            <figcaption>
              Heritage Hall, Calgary <span>2026</span>
            </figcaption>
          </figure>
          <div className="about-story">
            <h2 id="about-title" className="display">
              From Manila
              <br />
              to Calgary.
            </h2>
            {story.map((s) => (
              <p key={s.title}>{s.body}</p>
            ))}
          </div>
        </div>
        <details id="off-track" className="personal-fold">
          <summary>
            Outside the editor{" "}
            <span>
              Interests &amp; a playable guitar <b>+</b>
            </span>
          </summary>
          <div className="interest-notes">
            {interests.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
          <Strings />
        </details>
      </div>
    </section>
  );
}
