"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { EnquiryModalDetail } from "./enquiry-modal";

const DynamicEnquiryModal = dynamic(
  () => import("./enquiry-modal").then((m) => m.EnquiryModal),
  { ssr: false }
);

/**
 * Lightweight event listener mounted on pages so the enquiry modal bundle is only
 * downloaded when prefetched on hover/focus or triggered by click.
 */
export function EnquiryModalHost() {
  const [loaded, setLoaded] = React.useState(false);
  const [initialDetail, setInitialDetail] =
    React.useState<EnquiryModalDetail | null>(null);

  React.useEffect(() => {
    if (loaded) return;

    const handleFirstOpen = (e: CustomEvent<EnquiryModalDetail>) => {
      setInitialDetail(e.detail || {});
      setLoaded(true);
    };

    window.addEventListener("open-enquiry-modal" as any, handleFirstOpen as any);
    return () => {
      window.removeEventListener(
        "open-enquiry-modal" as any,
        handleFirstOpen as any
      );
    };
  }, [loaded]);

  if (!loaded) return null;

  return <DynamicEnquiryModal initialDetail={initialDetail} />;
}
