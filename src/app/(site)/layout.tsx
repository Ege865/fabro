import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { RevealObserver } from "@/components/site/reveal";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  // The static GitHub Pages build has no sessions; only the server app reads cookies.
  let signedIn = false;
  if (process.env.FABRO_STATIC_EXPORT !== "1") {
    const { getCurrentUser } = await import("@/server/auth");
    signedIn = !!(await getCurrentUser());
  }
  return (
    <>
      <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        İçeriğe geç
      </a>
      <SiteHeader signedIn={signedIn} />
      <main id="icerik">{children}</main>
      <SiteFooter />
      <RevealObserver />
    </>
  );
}
