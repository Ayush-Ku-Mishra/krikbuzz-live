export default function Spinner() {
  return (
    <div
      role="status"
      className="flex min-h-40 w-full items-center justify-center"
    >
      <span className="size-10 animate-spin rounded-full border-4 border-white/10 border-t-accent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
