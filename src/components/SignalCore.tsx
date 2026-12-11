"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FiArrowUpRight,
  FiBox,
  FiCrosshair,
  FiLayers,
  FiRotateCw,
} from "react-icons/fi";
import type { createSignalCore } from "@/lib/signal-core";

const layers = [
  { part: "Socket", discipline: "Data", project: "Barya", slug: "barya" },
  {
    part: "Board",
    discipline: "Network",
    project: "Diskarte",
    slug: "diskarte",
  },
  {
    part: "Processor",
    discipline: "Signal",
    project: "Resoniq",
    slug: "resoniq",
  },
  { part: "Housing", discipline: "Interface", project: "Aral", slug: "aral" },
];

export default function SignalCore() {
  const mount = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof createSignalCore> | null>(null);
  const pointer = useRef<{
    startX: number;
    startY: number;
    last: number;
    dragged: boolean;
  } | null>(null);
  const [selected, setSelected] = useState(-1);
  const layer = layers[selected];
  function inspect(index: number) {
    engine.current?.inspect(index);
    setSelected(index);
  }
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [assembled, setAssembled] = useState(false);

  useEffect(() => {
    const opening = mount.current;
    if (!opening) return;
    const closing = document.getElementById("core-return");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const controller = new AbortController();
    let attempted = false;
    let dock: Element = opening;

    async function load() {
      if (attempted) return;
      attempted = true;
      try {
        const { createSignalCore, loadSignalLighting } =
          await import("@/lib/signal-core");
        if (controller.signal.aborted) return;
        const lighting = await loadSignalLighting(controller.signal);
        if (controller.signal.aborted) return;
        dock.appendChild(canvas);
        engine.current = createSignalCore(canvas, lighting);
        engine.current.dock(dock === closing);
        dock.setAttribute("data-live", "true");
        setReady(true);
      } catch {
        if (!controller.signal.aborted) {
          canvas.remove();
          setFailed(true);
        }
      }
    }
    const loss = (event: Event) => {
      event.preventDefault();
      dock.removeAttribute("data-live");
      setFailed(true);
      setReady(false);
      engine.current?.dispose();
      engine.current = null;
      canvas.remove();
    };
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting)?.target;
      if (!visible) return;
      if (dock !== visible) {
        dock.removeAttribute("data-live");
        dock = visible;
        if (engine.current) {
          dock.appendChild(canvas);
          dock.setAttribute("data-live", "true");
          engine.current.dock(dock === closing);
        }
      }
      if (
        requested ||
        !matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)")
          .matches
      )
        void load();
    });
    observer.observe(opening);
    if (closing) observer.observe(closing);
    canvas.addEventListener("webglcontextlost", loss);
    return () => {
      controller.abort();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", loss);
      engine.current?.dispose();
      engine.current = null;
      dock.removeAttribute("data-live");
      canvas.remove();
    };
  }, [requested]);

  return (
    <figure className="instrument">
      <div className="scope" data-ready={ready}>
        <div className="scope-dial" aria-hidden="true">
          <i />
        </div>
        <div className="scope-reference" aria-hidden="true">
          <i /> SIGNAL CORE <span>/</span> XR–01
        </div>
        <div className="scope-axis" aria-hidden="true">
          + Y<br />│<br />
          └── X
        </div>
        {/* The poster is a render of the same model and remains visible without WebGL. */}
        <div
          className="processor-poster"
          role="img"
          aria-label="Exploded view of a machined silver heat sink, cobalt processor, circuit board and gold contact pins."
        />
        <div
          className="core-stage"
          ref={mount}
          aria-hidden="true"
          onPointerDown={(e) => {
            if (!ready) return;
            pointer.current = {
              startX: e.clientX,
              startY: e.clientY,
              last: e.clientX,
              dragged: false,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (pointer.current === null) return;
            const drag = pointer.current;
            drag.dragged ||=
              Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4;
            if (drag.dragged)
              engine.current?.rotate((e.clientX - drag.last) * 0.012);
            drag.last = e.clientX;
          }}
          onPointerUp={(e) => {
            if (pointer.current && !pointer.current.dragged)
              inspect(engine.current?.pick(e.clientX, e.clientY) ?? -1);
            pointer.current = null;
          }}
          onLostPointerCapture={() => {
            pointer.current = null;
          }}
        />
        <div className="part-label" aria-hidden="true">
          {layer ? layer.part : "04"}{" "}
          <span> / {layer ? layer.discipline : "LAYERS"}</span>
        </div>
      </div>
      <noscript>
        <style>{".enable-core{display:none}"}</style>
      </noscript>
      <figcaption className="scope-caption">
        <div className="scope-inspect">
          {ready ? (
            <button
              type="button"
              title="Inspect the next layer and its related case study"
              onClick={() =>
                inspect(selected <= 0 ? layers.length - 1 : selected - 1)
              }
            >
              <FiCrosshair /> Inspect layer
            </button>
          ) : (
            <span>Exploded assembly</span>
          )}
          <span aria-live="polite">
            {layer && ready && (
              <Link
                href={"/work/" + layer.slug}
                aria-label={layer.discipline + " case study: " + layer.project}
              >
                {layer.project} <FiArrowUpRight />
              </Link>
            )}
          </span>
        </div>
        {ready ? (
          <div className="scope-controls">
            <button
              type="button"
              onClick={() => engine.current?.rotate(Math.PI / 8)}
              title="Rotate model clockwise"
            >
              <FiRotateCw /> Rotate
            </button>
            <button
              type="button"
              aria-pressed={assembled}
              onClick={() => {
                engine.current?.assemble(!assembled);
                setAssembled(!assembled);
              }}
            >
              {assembled ? <FiLayers /> : <FiBox />}
              {assembled ? "Explode" : "Assemble"}
            </button>
          </div>
        ) : failed ? (
          <small>Static view</small>
        ) : (
          <button
            className="enable-core"
            type="button"
            onClick={() => setRequested(true)}
            disabled={requested}
          >
            {requested ? "Loading…" : "Explore in 3D"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
