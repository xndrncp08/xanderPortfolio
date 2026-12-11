import { FiArrowDownRight, FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { profile } from "@/data/content";
import SignalCore from "./SignalCore";
import LocalTime from "./LocalTime";

export default function Hero() {
  return (
    <section
      id="opening"
      data-scene="Opening"
      data-form="core"
      className="scene hero-field"
      aria-labelledby="hero-title"
    >
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span aria-hidden="true" /> Software developer
          </p>
          <h1 id="hero-title">
            <span className="line">
              <span>Xander</span>
            </span>{" "}
            <span className="line">
              <span>
                Rancap<span>.</span>
              </span>
            </span>
          </h1>
          <p className="hero-intro">
            I build full-stack software in Calgary for musicians chasing a tone,
            runners comparing splits, and a pharmacy closing its books.
          </p>
          <div className="hero-actions">
            <a href="#work" className="btn btn-primary">
              Explore work <FiArrowDownRight />
            </a>
            <a
              href={profile.resume}
              className="resume-link"
              target="_blank"
              rel="noopener"
            >
              Résumé <FiArrowUpRight />
              <span className="sr-only"> (opens PDF)</span>
            </a>
          </div>
        </div>
        <SignalCore />
      </div>
      <div className="hero-footer wrap">
        <span>
          <FiMapPin /> Calgary, Canada
        </span>
        <span className="hero-time">
          <LocalTime className="clock" />
        </span>
        <a href="#work">
          Project index <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
