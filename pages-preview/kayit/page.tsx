import type { Metadata } from "next";
import { PreviewNotice } from "@/components/site/preview-notice";

export const metadata: Metadata = { title: "Hesap oluştur" };

export default function RegisterPreview() {
  return <PreviewNotice title="Hesap oluşturma çok yakında." />;
}
