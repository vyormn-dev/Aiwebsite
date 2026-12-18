"use client";

import * as React from "react";
import { LoadingSkeleton } from "./LoadingSkeleton";

/** Avoid a loading flash on fast route changes; still show progress if the next page is slow. */
export function RouteLoading() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return <LoadingSkeleton variant="page" />;
}
