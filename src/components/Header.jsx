import Link from "next/link";
import { profile } from "@/data/content";
import MobileMenu from "./MobileMenu";

const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="masthead">
      <div className="wrap flex h-16 items-center justify-between gap-5">
        <Link
          href="/"
          className="wordmark"
          aria-label={profile.name + ", home"}
        >
          <span className="monogram" aria-hidden="true">
            xr<span>.</span>
          </span>
          <span>Xander Rancap</span>
        </Link>
        <nav aria-label="Primary" className="desktop-nav hidden md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link className="availability hidden sm:inline-flex" href="/#contact">
          <i />
          Available for work
        </Link>
        <MobileMenu links={nav} resume={profile.resume} />
      </div>
    </header>
  );
}
