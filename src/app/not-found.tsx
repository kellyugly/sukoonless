import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-read px-5 py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-serif text-4xl text-paper">Some things just aren&apos;t where we left them.</h1>
      <p className="mt-4 text-muted">This page included.</p>
      <Link href="/" className="mt-8 inline-block rounded-full border border-line px-5 py-2 text-sm text-muted hover:border-amber/50 hover:text-paper">
        Back home
      </Link>
    </section>
  );
}
