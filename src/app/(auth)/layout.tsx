import { redirect } from "next/navigation";
import { Wordmark } from "@/components/site/wordmark";
import { Sculpture } from "@/components/site/sculpture";
import { getCurrentUser } from "@/server/auth";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  if (await getCurrentUser()) redirect("/panel");
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-4 py-6 sm:px-10 lg:px-16">
        <Wordmark className="text-[1.3rem]" />
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-14">{children}</main>
        <p className="text-[0.78rem] text-faint">© {new Date().getFullYear()} FABRO · Build something real.</p>
      </div>
      <aside className="relative hidden overflow-hidden bg-stone lg:flex lg:flex-col lg:justify-between" aria-hidden>
        <div className="px-14 pt-16">
          <p className="display max-w-[16ch] text-[clamp(2.2rem,3.4vw,3.2rem)] !leading-[1.05]">
            Bir fikrin var. Onu gerçek bir işe dönüştürmek için gereken her şey burada.
          </p>
        </div>
        <Sculpture className="-mb-6 ml-auto w-[92%]" />
      </aside>
    </div>
  );
}
