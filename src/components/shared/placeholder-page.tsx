import { Construction } from "lucide-react";

type PlaceholderPageProps = {
  title: string;
  description: string;
  phase: string;
};

export function PlaceholderPage({
  title,
  description,
  phase,
}: PlaceholderPageProps) {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 lg:py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">{description}</p>
      <div className="mt-6 flex items-center gap-3 rounded-card border border-slate-200 bg-white p-4 shadow-card">
        <Construction className="size-5 text-warning" aria-hidden="true" />
        <p className="text-sm text-slate-700">
          Coming in <span className="font-mono">{phase}</span>.
        </p>
      </div>
    </section>
  );
}