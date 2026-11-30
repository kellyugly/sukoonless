"use client";

import Link from "next/link";
import { useEffect } from "react";

export function MovedTo({ href, label }: { href: string; label: string }) {
  useEffect(() => {
    window.location.replace(href);
  }, [href]);
  return (
    <section className="mx-auto max-w-read px-5 py-32 text-center">
      <p className="font-serif text-2xl text-paper">{label}.</p>
      <Link href={href} className="btn-ghost mt-6">
        Take me there →
      </Link>
    </section>
  );
}
