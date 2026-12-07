"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openPalette } from "./CommandPalette";

const TABS = [
  { href: "/", label: "Home", icon: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /> },
  { href: "/music/", label: "Music", icon: <><path d="M9 17V5l11-2v12" /><circle cx="6" cy="17" r="3" /><circle cx="17" cy="15" r="3" /></> },
  { href: "/coke-studio/", label: "Coke Studio", icon: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></> },
];

const icon = (children: React.ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

/** Phones: the places people go most, within reach of a thumb. */
export function TabBar() {
  const path = usePathname() ?? "/";
  const p = path.endsWith("/") ? path : path + "/";
  const cls = (on: boolean) => `flex h-[3.75rem] w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] ${on ? "text-amber" : "text-muted"}`;
  return (
    <nav data-tabbar aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-night pb-[env(safe-area-inset-bottom,0px)] sm:hidden">
      <ul className="grid grid-cols-4">
        {TABS.map((t) => {
          const on = t.href === "/" ? p === "/" : p.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={on ? "page" : undefined} className={cls(on)}>
                {icon(t.icon)}
                {t.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={openPalette} className={cls(false)}>
            {icon(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>)}
            Search
          </button>
        </li>
      </ul>
    </nav>
  );
}
