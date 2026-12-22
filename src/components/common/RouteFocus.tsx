'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Moves focus to the new page's main heading after a client-side navigation.
 *
 * Without this, focus can stay on the link that was clicked (or fall back to
 * the document body), so a screen reader user hears nothing about the new
 * page. The first render is skipped so a fresh page load keeps the browser's
 * own focus behaviour, and a hash-only change (the skip link) does not change
 * the pathname, so it is left alone.
 *
 * Falls back to the main landmark when the page has no <h1> yet, and never
 * takes focus away from a form field the new page has already focused.
 */
export function RouteFocus() {
  const pathname = usePathname();
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    if (previousPathname.current === null) {
      previousPathname.current = pathname;
      return;
    }
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    const active = document.activeElement;
    if (active instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;

    const target = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main');
    if (!target) return;
    // A heading is not focusable by default; -1 allows focus() without
    // adding it to the tab order.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus();
  }, [pathname]);

  return null;
}
