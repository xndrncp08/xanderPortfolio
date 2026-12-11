import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
// The same curve as --ease in globals.css, so CSS and scripted motion read as one.
CustomEase.create("site", "0.2,0.72,0.2,1");
gsap.defaults({ ease: "site", duration: 0.9 });

const masthead = 64;
const headings = "main :is(h2.display, .exhibit-title)";
const blocks = [
  ".folio-label",
  ".section-intro",
  ".exhibit-nav",
  ".exhibit-deck",
  ".exhibit-copy .text-link",
  ".exhibit-tail",
  ".index-spread nav li",
  ".archive-fold",
  ".about-story p",
  ".about-spread figcaption",
  ".field-quote",
  ".career-list li",
  ".practice-list li",
  ".personal-fold",
  ".closing-copy > p:not(.folio-label)",
  ".contact-actions",
  ".contact-links",
  ".folio-section .wrap > :not(.section-heading)",
  ".case-paper :is(.prose-measure, .case-quote, li, dl > div)",
  ".next-project",
]
  .map((selector) => "main " + selector)
  .join();

// Only content the reader has not reached yet is hidden, so nothing visible ever flashes out.
const unseen = (el) => el.getBoundingClientRect().top > innerHeight;

export function choreograph() {
  const mm = gsap.matchMedia();
  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      fine: "(hover: hover) and (pointer: fine)",
    },
    ({ conditions }) => {
      if (!conditions.motion) return;
      const undo = [];
      const listen = (el, type, fn, options) => {
        el.addEventListener(type, fn, options);
        undo.push(() => el.removeEventListener(type, fn, options));
      };

      // Wheel input is eased; touch and keyboard scrolling stay native.
      let lenis;
      if (conditions.fine) {
        lenis = new Lenis({ autoRaf: false, stopInertiaOnNavigate: true });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        undo.push(() => {
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        });
      }

      // Pointer clicks on same-page anchors glide; keyboard activation keeps native focus behaviour.
      listen(
        window,
        "click",
        (e) => {
          const link = e.target.closest?.("a[href*='#']");
          if (!link || !e.detail || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          const url = new URL(link.href);
          if (url.origin !== location.origin || url.pathname !== location.pathname) return;
          const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
          if (!target) return;
          e.preventDefault();
          history.replaceState(history.state, "", url.hash);
          if (lenis) lenis.scrollTo(target);
          else target.scrollIntoView({ behavior: "smooth" });
        },
        true,
      );

      gsap.fromTo(
        ".reading-track",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } },
      );

      // Plates and the portrait inset seat into place, hold, then tip away as their chapter passes.
      gsap.utils.toArray(".showcase .project-exhibit, .portrait-inset").forEach((el) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: el.closest(".scene"),
              start: "top bottom",
              end: `bottom top+=${masthead}`,
              scrub: true,
            },
          })
          .fromTo(
            el,
            { transformPerspective: 1100, rotationY: -10, yPercent: 16, rotation: 4, scale: 0.9 },
            { rotationY: 0, yPercent: 0, rotation: 0, scale: 1, ease: "sine.out", duration: 46 },
          )
          .to(el, { rotationY: 6, yPercent: 13, rotation: -3, scale: 0.96, ease: "sine.in", duration: 45 }, 55);
      });

      gsap.utils.toArray(".showcase").forEach((scene) => {
        const entry = { trigger: scene, start: "top bottom", end: `top top+=${masthead}`, scrub: true };
        gsap.from(scene.querySelector(".exhibit-copy"), { y: 25, ease: "none", scrollTrigger: entry });
        gsap.fromTo(
          scene.querySelector(".plate-bed"),
          { clipPath: "polygon(-10% -10%, 10% -10%, 35% 125%, -10% 125%)" },
          { clipPath: "polygon(-10% -10%, 125% -10%, 145% 125%, -10% 125%)", ease: "none", scrollTrigger: entry },
        );
      });

      // Each chapter sinks and dims beneath the next one; the archive preview is fixed, so the index stays put.
      gsap.utils.toArray("main .scene").forEach((scene) => {
        if (scene.matches(".work-index") || !scene.nextElementSibling?.matches(".scene")) return;
        gsap.to(scene.querySelectorAll(":scope > .wrap"), {
          y: () => innerHeight * 0.14,
          opacity: 0.4,
          ease: "power1.in",
          scrollTrigger: {
            trigger: scene,
            start: "bottom bottom",
            end: `bottom top+=${masthead}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });

      gsap.utils.toArray(".portrait-frame").forEach((frame) => {
        gsap.fromTo(
          frame.querySelector("img"),
          { yPercent: -5, scale: 1.12 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        if (unseen(frame))
          gsap.from(frame, {
            clipPath: "inset(100% 0% 0% 0%)",
            duration: 1.3,
            clearProps: "clipPath",
            scrollTrigger: { trigger: frame, start: "clamp(top 85%)", once: true },
          });
      });

      gsap.utils
        .toArray(headings)
        .filter(unseen)
        .forEach((heading) => {
          SplitText.create(heading, {
            type: "lines",
            mask: "lines",
            linesClass: "line",
            autoSplit: true,
            onSplit: (split) =>
              gsap.from(split.lines, {
                yPercent: 160,
                stagger: 0.09,
                duration: 1.1,
                scrollTrigger: { trigger: heading, start: "clamp(top 88%)", once: true },
              }),
          });
        });

      const items = gsap.utils.toArray(blocks).filter(unseen);
      gsap.set(items, { opacity: 0, y: 28 });
      ScrollTrigger.batch(items, {
        start: "clamp(top 92%)",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.08,
            clearProps: "opacity,transform",
          }),
      });

      if (conditions.fine) {
        gsap.utils.toArray(".btn-primary, .contact-actions .btn").forEach((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.6 });
          const y = gsap.quickTo(el, "y", { duration: 0.6 });
          listen(el, "pointermove", (e) => {
            const box = el.getBoundingClientRect();
            x((e.clientX - box.left - box.width / 2 - gsap.getProperty(el, "x")) * 0.3);
            y((e.clientY - box.top - box.height / 2 - gsap.getProperty(el, "y")) * 0.4);
          });
          listen(el, "pointerleave", () => {
            x(0);
            y(0);
          });
        });

        gsap.utils.toArray(".plate-link").forEach((el) => {
          gsap.set(el, { transformPerspective: 1100 });
          const tiltX = gsap.quickTo(el, "rotationX", { duration: 0.8 });
          const tiltY = gsap.quickTo(el, "rotationY", { duration: 0.8 });
          listen(el, "pointermove", (e) => {
            const box = el.getBoundingClientRect();
            tiltY(((e.clientX - box.left) / box.width - 0.5) * 7);
            tiltX(((e.clientY - box.top) / box.height - 0.5) * -5);
          });
          listen(el, "pointerleave", () => {
            tiltX(0);
            tiltY(0);
          });
        });
      }

      // Opening a fold or late content changes the page height; re-measure once it settles.
      const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
      const resize = new ResizeObserver(() => refresh.restart(true));
      resize.observe(document.querySelector("main"));
      undo.push(() => resize.disconnect());

      return () => undo.forEach((fn) => fn());
    },
  );
  return () => mm.revert();
}
