"use client";

import dynamic from "next/dynamic";
import type { EnquiryFormProps } from "./enquiry-form";

const LazyEnquiryForm = dynamic(
  () => import("./enquiry-form").then((m) => m.EnquiryForm),
  {
    ssr: true,
  }
);

export function DynamicEnquiryForm(props: EnquiryFormProps) {
  return <LazyEnquiryForm {...props} />;
}
