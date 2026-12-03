import type { Metadata } from "next";
import { PreviewNotice } from "@/components/site/preview-notice";

export const metadata: Metadata = { title: "Giriş yap" };

export default function LoginPreview() {
  return <PreviewNotice title="Giriş, uygulama yayına alındığında açılacak." />;
}
