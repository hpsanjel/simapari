export default function WebsiteLoading() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-16">
      <div className="space-y-4">
        <div className="h-4 w-36 animate-pulse bg-muted" />
        <div className="h-10 w-64 animate-pulse bg-muted" />
        <div className="h-5 w-full max-w-xl animate-pulse bg-muted" />
      </div>
    </main>
  );
}
