import Link from "next/link";
import { ProductPreview } from "./product-preview";
import { ArrowRight } from "@/components/ui/icons";

/**
 * Shown only in the static GitHub Pages build, where the server-side app
 * (accounts, panel, AI) cannot run. Says so plainly instead of a dead form.
 */
export function PreviewNotice({ title, showPanel = false }: { title: string; showPanel?: boolean }) {
  return (
    <section className="mx-auto max-w-[1240px] px-4 pb-28 pt-32 sm:px-6 lg:px-10 lg:pt-44">
      <p className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-ink/40" aria-hidden />
        Önizleme sürümü
      </p>
      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-end">
        <h1 className="display text-[clamp(2.6rem,6.4vw,5.4rem)] lg:col-span-7">{title}</h1>
        <div className="lg:col-span-5">
          <p className="text-[1.02rem] leading-relaxed text-ink-2">
            Bu adres FABRO&apos;nun tanıtım sitesini yayınlıyor. Hesap oluşturma, kullanıcı paneli ve AI iş ortağı bir sunucu gerektirdiği
            için bu önizlemede kapalı; uygulama yayına alındığında burada çalışacak.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {!showPanel && (
              <Link href="/panel" className="btn btn-ink">
                Panelden bir görünüm <ArrowRight className="arrow" size={16} />
              </Link>
            )}
            <Link href="/" className="btn btn-ghost">
              Ana sayfaya dön
            </Link>
          </div>
        </div>
      </div>
      {showPanel && (
        <div className="mt-16 lg:mt-24">
          <ProductPreview />
        </div>
      )}
    </section>
  );
}
