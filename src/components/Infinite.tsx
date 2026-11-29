"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Paw, SleepingCat } from "./Cat";
import { usePrefs } from "./Prefs";

/** Show a page of items, add another page whenever the sentinel scrolls into view. */
export function useInfinite<T>(items: T[], resetKey: string, page = 12) {
  const [n, setN] = useState(page);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setN(page), [resetKey, page]);

  const loadMore = useCallback(() => setN((x) => x + page), [page]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && loadMore(), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, resetKey]);

  return { shown: items.slice(0, n), more: n < items.length, remaining: Math.max(0, items.length - n), ref, loadMore };
}

export function LoadMore({
  more,
  remaining,
  onMore,
  sentinel,
  doneText,
}: {
  more: boolean;
  remaining?: number;
  onMore: () => void;
  sentinel: React.RefObject<HTMLDivElement | null>;
  doneText?: string;
}) {
  const { t } = usePrefs();
  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      {more ? (
        <>
          <div ref={sentinel} aria-hidden className="h-1 w-full" />
          <button type="button" onClick={onMore} className="btn-ghost group">
            <Paw className="h-4 w-4 text-amber transition-transform group-hover:-rotate-12" />
            {t("more.paw")}{remaining ? ` · ${remaining} ${t("more.left")}` : ""}
          </button>
        </>
      ) : (
        <>
          <SleepingCat className="h-auto w-24" />
          <p className="text-sm text-faint">{doneText ?? t("more.done")}</p>
        </>
      )}
    </div>
  );
}
