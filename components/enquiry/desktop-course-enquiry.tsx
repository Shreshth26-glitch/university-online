"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { EnquiryFormProps } from "./enquiry-form";

const DesktopOnlyForm = dynamic(
  () => import("./enquiry-form").then((m) => m.EnquiryForm),
  { ssr: false }
);

/**
 * Only mounts the sticky desktop course enquiry form on lg+ (>= 1024px) screens
 * so mobile visitors do not pay bundle/hydration overhead for a hidden desktop panel.
 */
export function DesktopCourseEnquiry(props: EnquiryFormProps) {
  const [isDesktop, setIsDesktop] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!isDesktop) return null;

  return <DesktopOnlyForm {...props} />;
}
