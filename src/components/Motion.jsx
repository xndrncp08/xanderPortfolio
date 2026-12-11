"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Scroll choreography loads after hydration so it never holds up first paint.
export default function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    let live = true;
    let undo;
    import("@/lib/motion").then(({ choreograph }) => {
      if (live) undo = choreograph();
    });
    return () => {
      live = false;
      undo?.();
    };
  }, [pathname]);
  return null;
}
