import type { Metadata } from "next";
import { PreviewNotice } from "@/components/site/preview-notice";

export const metadata: Metadata = { title: "Panel önizlemesi" };

export default function PanelPreview() {
  return <PreviewNotice title="Panelden bir görünüm." showPanel />;
}
