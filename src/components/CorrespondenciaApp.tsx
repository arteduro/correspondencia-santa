"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { CartaRegistro } from "@/lib/types";

const MAX_CARACTERES = 1000;

const ACCESOS_RAPIDOS = [
  {
    etiqueta: "App con Gemini",
    texto:
      "Querido Santa, este año estoy creando una aplicación navideña con Gemini y Google Cloud Run para llevar magia a todas las familias.",
  },
  {
    etiqueta: "Deseo navideño",
    texto:
      "Deseo mucha salud, paz, unión y momentos inolvidables junto a toda mi familia y seres queridos en esta Navidad.",
  },
  {
    etiqueta: "Write in English",
    texto:
      "Dear Santa, thank you for bringing joy and magic every Christmas! Wishing everyone at the North Pole a wonderful holiday season.",
  },
];

type TabActiva = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function CorrespondenciaApp() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);

  useEffect(() => {
    let cancelado = false;

    async function cargarInicial() {
      try {
        const res = await fetch("/api/cartas", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          cartas?: Array<{
            id: string;
            nombre: string;
            ciudad: string;
            respuesta: string;
            createdAt: string | null;
          }>;
        };
        if (!cancelado && Array.isArray(data.cartas)) {
          setCartasRecientes(
            data.cartas.map((item) => ({
              id: item.id,
              nombre: item.nombre,
              ciudad: item.ciudad,
              carta: "",
              respuesta: item.respuesta,
              fecha: item.createdAt ?? new Date().toISOString(),
            })),
          );
        }
      } catch {
        // Silencioso en carga inicial; se reintenta al enviar
      } finally {
        if (!cancelado) {
          setCargandoRecientes(false);
        }
      }
    }

    void cargarInicial();

    return () => {
      cancelado = true;
    };
  }, []);

  function aplicarAccesoRapido(texto: string) {
    setError(null);
    setCarta((prev) => {
      const base = prev.trim();
      if (!base) return texto;
      const combinada = `${base} ${texto}`;
      return combinada.slice(0, MAX_CARACTERES);
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setError(`Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaRegistro;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setError(
          data.error ?? "No se pudo enviar tu carta. Inténtalo de nuevo.",
        );
        return;
      }

      setPostalActual(data.carta);
      setCartasRecientes((prev) => [data.carta!, ...prev]);
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Inténtalo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  }

  const restantes = MAX_CARACTERES - carta.length;

  return (
    <div className="grid w-full flex-1 grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
      {/* Panel izquierdo: Escritura */}
      <section
        aria-labelledby="titulo-formulario"
        className="flex flex-col rounded-2xl border border-indigo-300/20 bg-slate-900/75 p-6 shadow-2xl backdrop-blur-md sm:p-7 lg:col-span-5"
      >
        <div className="mb-5 border-b border-indigo-300/15 pb-4">
          <h2
            id="titulo-formulario"
            className="font-serif text-2xl font-bold text-white"
          >
            Redacta tu carta
          </h2>
          <p className="mt-1 text-sm text-indigo-100/80">
            Completa tus datos y envía tus deseos directamente al Polo Norte.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between space-y-5"
          noValidate
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-xs font-bold tracking-wider text-indigo-200 uppercase"
                >
                  TU NOMBRE
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía Morales"
                  className="mt-1.5 w-full rounded-xl border border-indigo-300/25 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="block text-xs font-bold tracking-wider text-indigo-200 uppercase"
                >
                  TU CIUDAD
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Madrid, Bogotá"
                  className="mt-1.5 w-full rounded-xl border border-indigo-300/25 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="carta"
                  className="block text-xs font-bold tracking-wider text-indigo-200 uppercase"
                >
                  TU CARTA PARA SANTA
                </label>
                <span
                  className={`text-xs font-semibold ${
                    restantes < 80 ? "text-amber-300" : "text-indigo-200/80"
                  }`}
                >
                  {carta.length}/{MAX_CARACTERES}
                </span>
              </div>
              <textarea
                id="carta"
                name="carta"
                required
                rows={7}
                maxLength={MAX_CARACTERES}
                value={carta}
                onChange={(e) => setCarta(e.target.value)}
                placeholder="Querido Santa, este año quiero..."
                className="mt-1.5 w-full resize-y rounded-xl border border-indigo-300/25 bg-slate-950/70 px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
              />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wider text-indigo-200/85 uppercase">
                Accesos rápidos
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ACCESOS_RAPIDOS.map((item) => (
                  <button
                    key={item.etiqueta}
                    type="button"
                    onClick={() => aplicarAccesoRapido(item.texto)}
                    className="rounded-full border border-indigo-300/30 bg-indigo-500/20 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 transition hover:border-amber-300/60 hover:bg-indigo-500/35 focus:outline-none focus:ring-2 focus:ring-amber-300/40"
                  >
                    + {item.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/45 bg-rose-950/70 px-4 py-3 text-sm font-medium text-rose-100"
              >
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a1161d] to-[#c42129] px-5 py-3.5 text-base font-semibold text-white shadow-lg transition hover:from-[#8a1218] hover:to-[#ab1b22] focus:outline-none focus:ring-2 focus:ring-amber-300/60 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {enviando
              ? "Enviando al Polo Norte..."
              : "Enviar carta al Polo Norte"}
          </button>
        </form>
      </section>

      {/* Panel derecho: Buzón / Postal */}
      <section
        aria-labelledby="titulo-buzon"
        className="flex flex-col overflow-hidden rounded-2xl border border-indigo-300/20 bg-slate-900/75 shadow-2xl backdrop-blur-md lg:col-span-7"
      >
        {/* Cabecera superior roja */}
        <div className="flex flex-col gap-3 bg-gradient-to-r from-[#8f141b] via-[#a71b23] to-[#8f141b] px-6 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="titulo-buzon"
              className="font-serif text-lg font-bold tracking-tight sm:text-xl"
            >
              Santa AI - Buzón Postal Navideño en Vivo
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Vistas del buzón postal"
            className="inline-flex self-start rounded-xl bg-black/25 p-1 sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tabActiva === "postal"}
              onClick={() => setTabActiva("postal")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                tabActiva === "postal"
                  ? "bg-white text-[#8f141b] shadow-sm"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              Postal de Santa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tabActiva === "recientes"}
              onClick={() => setTabActiva("recientes")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                tabActiva === "recientes"
                  ? "bg-white text-[#8f141b] shadow-sm"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              Cartas recientes ({cartasRecientes.length})
            </button>
          </div>
        </div>

        {/* Contenido del buzón */}
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          {enviando ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-1 min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-300/30 bg-slate-950/45 p-8 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/50 bg-amber-400/15 text-2xl">
                <span className="animate-bounce" aria-hidden="true">
                  ✉️
                </span>
              </div>
              <p className="mt-4 font-serif text-xl font-bold text-white">
                Los elfos están entregando tu carta...
              </p>
              <p className="mt-2 max-w-md text-sm text-indigo-100/80">
                El trineo acaba de despegar hacia el taller del Polo Norte. En
                un momento recibirás tu postal firmada.
              </p>
            </div>
          ) : tabActiva === "postal" ? (
            postalActual ? (
              <article className="airmail-border my-auto rounded-2xl p-2.5 shadow-xl">
                <div className="stamp-perforated rounded-xl p-6 text-[#1d241e] sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d9c293] pb-5">
                    <div>
                      <p className="text-xs font-bold tracking-[0.22em] text-[#7a1218] uppercase">
                        Postal Oficial · Correo del Polo Norte
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-bold text-[#133b2e]">
                        Para {postalActual.nombre}
                      </h3>
                      <p className="text-sm font-medium text-[#464e46]">
                        Destino: {postalActual.ciudad}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="flex h-18 w-18 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#7a1218] bg-[#f7e7ce]/85 text-center text-[9px] font-bold tracking-wider text-[#7a1218] uppercase -rotate-12"
                      >
                        <span>Polo Norte</span>
                        <span className="my-0.5 text-xs text-[#9e7320]">★</span>
                        <span>25 Dic</span>
                      </div>

                      <div
                        aria-hidden="true"
                        className="postage-stamp flex h-20 w-16 shrink-0 flex-col items-center justify-between rounded-sm bg-[#7a1218] p-2 text-center text-[#fdf8ec]"
                      >
                        <span className="text-[8px] font-bold tracking-widest text-[#f3d27a] uppercase">
                          Polo Norte
                        </span>
                        <span className="text-xl leading-none">🎄</span>
                        <span className="text-[9px] font-semibold tracking-wide">
                          1ª CLASE
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <p className="font-handwriting text-2xl leading-relaxed text-[#1d241e] sm:text-[26px]">
                      {postalActual.respuesta}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#d9c293] pt-5 sm:flex-row sm:items-end">
                    <div>
                      <p className="font-handwriting text-3xl font-bold text-[#7a1218]">
                        Santa Claus, Polo Norte
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#464e46]">
                        Matasellada el {formatearFecha(postalActual.fecha)}
                      </p>
                    </div>

                    <div className="max-w-xs rounded-xl border border-[#c6973b]/45 bg-[#f3e5c7] px-3.5 py-2.5 text-xs text-[#2b332c]">
                      <span className="font-semibold text-[#133b2e]">
                        Tu carta:
                      </span>{" "}
                      “{postalActual.carta}”
                    </div>
                  </div>
                </div>
              </article>
            ) : (
              <div className="flex flex-1 min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-300/30 bg-slate-950/45 p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/15 text-2xl">
                  <span aria-hidden="true">🎄</span>
                </div>
                <h3 className="mt-4 font-serif text-xl font-bold text-white">
                  Tu buzón espera la primera carta
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-indigo-100/80">
                  Completa el formulario de la izquierda y presiona{" "}
                  <strong className="font-semibold text-amber-200">
                    “Enviar carta al Polo Norte”
                  </strong>{" "}
                  para recibir una postal personalizada de Santa.
                </p>
              </div>
            )
          ) : cargandoRecientes ? (
            <div className="flex flex-1 min-h-[300px] items-center justify-center text-sm text-indigo-200">
              Cargando cartas recientes...
            </div>
          ) : cartasRecientes.length === 0 ? (
            <div className="flex flex-1 min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-300/30 bg-slate-950/45 p-8 text-center">
              <p className="font-serif text-lg font-bold text-white">
                Aún no hay cartas en el buzón
              </p>
              <p className="mt-1 text-sm text-indigo-100/80">
                Sé la primera persona en enviar su carta al Polo Norte.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {cartasRecientes.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-indigo-300/20 bg-slate-950/55 p-4 transition hover:border-amber-300/45"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">
                        {item.nombre}{" "}
                        <span className="font-normal text-indigo-200/85">
                          · {item.ciudad}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-indigo-200/70">
                        {formatearFecha(item.fecha)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPostalActual(item);
                        setTabActiva("postal");
                      }}
                      className="rounded-lg border border-amber-300/50 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25"
                    >
                      Ver postal
                    </button>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-sm text-indigo-100/90">
                    “{item.carta}”
                  </p>

                  <div className="mt-3 rounded-lg border border-indigo-300/15 bg-indigo-950/50 px-3 py-2 text-xs text-indigo-100/85">
                    <span className="font-semibold text-amber-200">
                      Respuesta de Santa:
                    </span>{" "}
                    <span className="line-clamp-2">{item.respuesta}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
