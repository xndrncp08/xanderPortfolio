"use client";
import { useRef } from "react";
import Link from "next/link";

export default function MobileMenu({ links, resume }) {
  const menu = useRef(null);
  function close() {
    if (menu.current) menu.current.open = false;
  }
  return (
    <details
      className="mobile-menu md:hidden"
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          close();
          menu.current?.querySelector("summary")?.focus();
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      }}
    >
      <summary aria-controls="mobile-nav">
        <span>Menu</span>
        <span>Close</span>
      </summary>
      <nav
        id="mobile-nav"
        data-lenis-prevent
        aria-label="Primary"
        className="absolute inset-x-0 top-16 border-b border-line bg-bg"
      >
        <ul className="wrap divide-y divide-line">
          {links.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={close}
                className="display block py-4 text-3xl"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={resume}
              target="_blank"
              rel="noopener"
              onClick={close}
              className="display block py-4 text-3xl"
            >
              Résumé ↗
            </a>
          </li>
        </ul>
      </nav>
    </details>
  );
}
