import Link from "next/link";
import { Wordmark } from "@/components/site/wordmark";
import { ArrowRight } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col px-4 py-6 sm:px-10">
      <Wordmark className="text-[1.3rem]" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center">
        <p className="font-mono text-sm text-faint">404</p>
        <h1 className="display mt-4 text-[clamp(2.6rem,7vw,4.6rem)]">Bu sayfa henüz inşa edilmedi.</h1>
        <p className="mt-4 text-mute">Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.</p>
        <Link href="/" className="btn btn-ink mt-8 self-start">
          Ana sayfaya dön <ArrowRight className="arrow" size={16} />
        </Link>
      </main>
    </div>
  );
}
