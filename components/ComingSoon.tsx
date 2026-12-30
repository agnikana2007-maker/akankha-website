export default function ComingSoon({ title, phase }: { title: string; phase: string }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-serif text-3xl">{title}</h1>
      <p className="mt-4">This section is planned for {phase} of the build and is not live yet.</p>
    </section>
  );
}
