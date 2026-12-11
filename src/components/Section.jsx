export default function Section({
  id,
  label,
  title,
  intro,
  children,
  className = "",
}) {
  return (
    <section
      id={id}
      data-scene={title}
      data-form="quiet"
      aria-labelledby={id + "-title"}
      className={"scene folio-section " + className}
    >
      <div className="wrap">
        <header className="section-heading">
          <div>
            <p className="folio-label">
              <i aria-hidden="true" />
              {label}
            </p>
            <h2 id={id + "-title"} className="display">
              {title}
            </h2>
          </div>
          {intro && <p className="section-intro">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
