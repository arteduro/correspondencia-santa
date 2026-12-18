import type { CartaRegistro } from "./types";

const MAX_CARTAS = 50;

const globalStore = globalThis as typeof globalThis & {
  __cartasSanta?: CartaRegistro[];
};

function getCartasList(): CartaRegistro[] {
  if (!globalStore.__cartasSanta) {
    globalStore.__cartasSanta = [];
  }
  return globalStore.__cartasSanta;
}

export function guardarCarta(registro: CartaRegistro): CartaRegistro {
  const lista = getCartasList();
  lista.unshift(registro);
  if (lista.length > MAX_CARTAS) {
    lista.length = MAX_CARTAS;
  }
  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getCartasList()];
}
