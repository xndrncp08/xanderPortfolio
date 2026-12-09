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
  const canvas = useRef<HTMLCanvasElement>(null);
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
    const el = canvas.current;
    if (!el) return;
    let cancelled = false;
    async function load() {
      if (!el || cancelled) return;
      try {
        const { createSignalCore } = await import("@/lib/signal-core");
        if (cancelled) return;
        engine.current = createSignalCore(el);
        setReady(true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    const loss = (event: Event) => {
      event.preventDefault();
      setFailed(true);
      setReady(false);
      engine.current?.dispose();
      engine.current = null;
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (
        requested ||
        !matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)")
          .matches
      )
        void load();
    });
    observer.observe(el);
    el.addEventListener("webglcontextlost", loss);
    return () => {
      cancelled = true;
      observer.disconnect();
      el.removeEventListener("webglcontextlost", loss);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [requested]);

  return (
    <figure className="instrument">
      <div className="scope" data-ready={ready}>
        <div className="scope-reference" aria-hidden="true">
          <i /> FIG. 01 <span>/</span> SIGNAL CORE
        </div>
        <div className="scope-axis" aria-hidden="true">
          Y<br />│<br />
          └─ X
        </div>
        {/* The poster is a render of the same model and remains visible without WebGL. */}
        <div
          className="processor-poster"
          role="img"
          aria-label="Exploded view of a machined silver heat sink, cobalt processor, circuit board and gold contact pins."
        />
        <canvas
          ref={canvas}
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
          {layer ? layer.part : "XR–01"}{" "}
          <span> / {layer ? layer.discipline : "CORE"}</span>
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
            <span>XR–01 / Exploded view</span>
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
