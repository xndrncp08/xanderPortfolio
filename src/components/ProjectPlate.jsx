import Image from "next/image";

export default function ProjectPlate({
  project,
  sizes,
  priority = false,
  className = "aspect-[16/10]",
}) {
  if (project.preview) {
    return (
      <div className={`project-exhibit exhibit-${project.slug} ${className}`}>
        <div className="exhibit-screen">
          <Image
            src={project.preview}
            alt={
              project.slug === "diskarte"
                ? "Diskarte’s community home screen"
                : "Resoniq’s practice room with metronome and loop controls"
            }
            fill
            sizes={sizes}
            priority={priority}
          />
        </div>
        {project.mobilePreview && (
          <div className="exhibit-phone">
            <Image
              src={project.mobilePreview}
              alt="Diskarte’s mobile community view"
              fill
              sizes="(min-width: 700px) 13vw, 20vw"
              priority={priority}
            />
          </div>
        )}
      </div>
    );
  }
  return (
    <div
      className={`relative overflow-hidden rounded-sm bg-carbon ${className}`}
    >
      <Image
        src={project.logo ?? project.image}
        alt={`${project.title} ${project.logo ? "logo" : project.slug === "barya" ? "brand artwork" : "screenshot"}`}
        fill
        sizes={sizes}
        priority={priority}
        className={project.logo ? "object-contain" : "object-cover object-top"}
      />
    </div>
  );
}
