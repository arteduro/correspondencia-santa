import CorrespondenciaApp from "@/components/CorrespondenciaApp";
import NieveFondo from "@/components/NieveFondo";

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <NieveFondo />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="border-b border-indigo-400/20 bg-slate-950/35 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-indigo-300/35 bg-indigo-500/20 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-100">
                  12 días Gemini
                </span>
                <span className="inline-flex items-center rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-xs font-semibold tracking-wide text-amber-200">
                  Edición Polo Norte
                </span>
              </div>
              <h1 className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                La Correspondencia de Santa
              </h1>
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-indigo-100/85">
              Escribe tu carta al Polo Norte y recibe una postal navideña
              directa desde el taller de Santa Claus.
            </p>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-10">
          <CorrespondenciaApp />
        </main>

        <footer className="border-t border-indigo-400/20 bg-slate-950/40 py-4 text-center text-xs font-medium text-indigo-200/85">
          Powered by Google Gemini. Using para Google Cloud Run
        </footer>
      </div>
    </div>
  );
}
