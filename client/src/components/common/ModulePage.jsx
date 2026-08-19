import PageHeader from "./PageHeader";

export default function ModulePage({
  title,
  description = 'Scaffolded page ready for backend integration.',
}) {
  return (
    <section className="rounded-3xl border border-app-border bg-app-surfaceAlt p-6 shadow-[0_15px_45px_-30px_rgba(15,23,42,0.9)]">
      <PageHeader title={title} subtitle={description} />
      <div className="text-app-softText text-sm">
        This area is ready for feature integration and backend data sources.
      </div>
    </section>
  )
}
