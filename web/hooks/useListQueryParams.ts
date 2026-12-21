"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Period } from "@/domain/repositories/ListOptions";
import { buildListHref, parseListPage, parseListPeriod } from "@/lib/listQuery";

type NavigationMode = "push" | "replace";

export function useListQueryParams() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const page = parseListPage(searchParams.get("page"));
  const period = parseListPeriod(searchParams.get("period"));

  const navigate = useCallback(
    (nextPage: number, nextPeriod: Period | undefined, mode: NavigationMode = "push") => {
      const currentParams = new URLSearchParams(queryString);
      const href = buildListHref(pathname, currentParams, nextPage, nextPeriod);
      const currentHref = queryString ? `${pathname}?${queryString}` : pathname;
      if (href === currentHref) return;

      if (mode === "replace") {
        router.replace(href, { scroll: false });
      } else {
        router.push(href, { scroll: false });
      }
    },
    [pathname, queryString, router],
  );

  useEffect(() => {
    const currentParams = new URLSearchParams(queryString);
    const href = buildListHref(pathname, currentParams, page, period);
    const currentHref = queryString ? `${pathname}?${queryString}` : pathname;
    if (href !== currentHref) router.replace(href, { scroll: false });
  }, [page, pathname, period, queryString, router]);

  return { page, period, navigate };
}
