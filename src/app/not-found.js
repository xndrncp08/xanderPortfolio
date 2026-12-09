import Link from "next/link";
export default function NotFound() {
  return (
    <section className="wrap py-28">
      <p className="folio-label">
        <i /> Error 404
      </p>
      <h1 className="display mt-6 text-7xl">Page missing.</h1>
      <Link href="/#work" className="btn btn-primary mt-10">
        Return to selected work ↗
      </Link>
    </section>
  );
}
