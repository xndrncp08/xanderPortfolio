import Image from "next/image";

export default function ProjectPlate({ project, priority = false }) {
  const screenshot = project.preview || !project.logo;
  return (
    <figure
      className={`project-exhibit exhibit-${project.slug}`}
      data-screen={screenshot ? "true" : "false"}
    >
      <div className="plate-bed" aria-hidden="true" />
      <div className="exhibit-screen">
        <Image
          src={project.preview ?? project.logo ?? project.image}
          alt={
            project.previewAlt ??
            `${project.title} ${project.logo ? "project artwork" : "interface"}`
          }
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 800px) 580px, (max-width: 1540px) 50vw, 720px"
          priority={priority}
        />
      </div>
      {project.mobilePreview && (
        <div className="exhibit-phone">
          <Image
            src={project.mobilePreview}
            alt={`${project.title} on mobile`}
            fill
            sizes="(min-width: 800px) 11vw, 22vw"
            priority={priority}
          />
        </div>
      )}
    </figure>
  );
}
