import { profile } from "@/data/content";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Manila → Calgary</span>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}
