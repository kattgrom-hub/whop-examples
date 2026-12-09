"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    whop?: {
      track: (eventName: string, properties?: Record<string, unknown>) => void;
    };
  }
}

/**
 * The Whop loader fires the first page view. Next.js client-side navigation
 * does not request another HTML document, so report subsequent route changes.
 */
export default function WhopRouteTracking() {
  const pathname = usePathname();
  const isInitialRender = useRef(true);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }

    window.whop?.track("page");
  }, [pathname]);

  return null;
}
