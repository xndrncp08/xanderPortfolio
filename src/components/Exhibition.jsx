"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// A narrow reading line tracks tall chapters as well as single-screen exhibits.
export default function Exhibition({ children }) {
  const pathname = usePathname();
  return <SceneHeader key={pathname}>{children}</SceneHeader>;
}

function SceneHeader({ children }) {
  const [position, setPosition] = useState({
    index: 0,
    count: 0,
    form: "core",
    name: "",
  });

  useEffect(() => {
    const chapters = [...document.querySelectorAll("main [data-scene]")];
    let observer;
    function observe() {
      observer?.disconnect();
      const line = Math.floor(window.innerHeight * 0.45);
      observer = new IntersectionObserver(
        (entries) => {
          const chapter = entries.find((entry) => entry.isIntersecting)?.target;
          if (chapter) {
            setPosition({
              index: chapters.indexOf(chapter) + 1,
              count: chapters.length,
              form: chapter.dataset.form || "plate",
              name: chapter.dataset.scene,
            });
          }
        },
        {
          rootMargin: `-${line}px 0px -${window.innerHeight - line - 2}px 0px`,
        },
      );
      chapters.forEach((chapter) => observer.observe(chapter));
    }
    observe();
    window.addEventListener("resize", observe);
    return () => {
      window.removeEventListener("resize", observe);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <header className="masthead">
        <div className="wrap mast-row">
          {children}
          <div className="scene-position">
            {position.count > 0 && (
              <>
                <span className="sr-only">
                  Chapter {position.index} of {position.count}, {position.name}
                </span>
                <i aria-hidden="true" />
                <span aria-hidden="true">
                  {String(position.index).padStart(2, "0")} <b>/</b>{" "}
                  {String(position.count).padStart(2, "0")}
                </span>
              </>
            )}
          </div>
        </div>
        <div
          className="reading-track"
          aria-hidden="true"
          style={{
            "--progress": position.count ? position.index / position.count : 0,
          }}
        />
      </header>
      <div className="carrier" data-form={position.form} aria-hidden="true">
        <div className="carrier-stack">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    </>
  );
}
