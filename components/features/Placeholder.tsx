export function Placeholder({ title, note = "This page is coming soon. 🌙" }: { title: string; note?: string }) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted-foreground">{note}</p>
    </section>
  );
}
