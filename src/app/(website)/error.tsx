"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface WebsiteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function WebsiteError({ error, reset }: WebsiteErrorProps) {
  useEffect(() => {
    console.error("Website route error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-destructive">
        Application Error
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <Button className="mt-6" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
