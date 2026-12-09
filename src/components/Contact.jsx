import { FiArrowUpRight } from "react-icons/fi";
import { profile, socials } from "@/data/content";
import CopyEmail from "./CopyEmail";
export default function Contact() {
  return (
    <section
      id="contact"
      className="contact-field"
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <p className="folio-label">
          <i /> Contact
        </p>
        <h2 id="contact-title" className="display">
          Let’s talk<span>.</span>
        </h2>
        <p>{profile.status} Based in Calgary and happy to work remotely.</p>
        <div className="contact-actions">
          <a className="email-link" href={"mailto:" + profile.email}>
            {profile.email} <FiArrowUpRight />
          </a>
          <CopyEmail email={profile.email} />
        </div>
        <div className="contact-links">
          {socials.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener">
              {s.label} <FiArrowUpRight />
            </a>
          ))}
          <a href={profile.resume} download="Xander_Rancap_Resume.pdf">
            Download résumé ↓
          </a>
        </div>
      </div>
    </section>
  );
}
