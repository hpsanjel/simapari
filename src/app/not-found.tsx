import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold">
        The requested page could not be found
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The article or section may have moved or is no longer available.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Return to Simapari
      </Link>
    </main>
  );
}
