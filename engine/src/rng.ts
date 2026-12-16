// Generador de números pseudoaleatorios con semilla (mulberry32).
//
// Es PURO: no guarda estado adentro. Recibe el estado actual y devuelve el
// valor junto con el estado siguiente. Ese estado (un entero) vive dentro del
// estado de la partida, así que misma semilla + mismas acciones = misma partida.

/** Estado del RNG: un entero sin signo de 32 bits. */
export type EstadoRng = number;

const DOS_A_LA_32 = 0x1_0000_0000;

export interface Resultado<T> {
  readonly valor: T;
  readonly rng: EstadoRng;
}

export function crearRng(semilla: number): EstadoRng {
  if (!Number.isInteger(semilla)) {
    throw new Error(`La semilla tiene que ser un entero, llegó ${semilla}`);
  }
  // `>>> 0` fuerza el número a uint32 (los negativos o enormes "dan la vuelta").
  return semilla >>> 0;
}

/** Siguiente entero uniforme en [0, 2^32). */
export function siguienteUint32(rng: EstadoRng): Resultado<number> {
  const estado = (rng + 0x6d2b79f5) >>> 0;
  let t = estado;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { valor: (t ^ (t >>> 14)) >>> 0, rng: estado };
}

/**
 * Entero uniforme en [min, max], ambos incluidos.
 *
 * Usa "rechazo" en vez de un simple `% n`: si 2^32 no es múltiplo de n, los
 * primeros restos saldrían un poquito más seguido. Descartando los valores
 * del último tramo incompleto, todas las caras quedan exactamente igual de
 * probables. (El sesgo con % sería mínimo, pero así no hay que justificarlo.)
 */
export function enteroEntre(rng: EstadoRng, min: number, max: number): Resultado<number> {
  if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
    throw new Error(`Rango inválido: [${min}, ${max}]`);
  }
  const n = max - min + 1;
  if (n > DOS_A_LA_32) throw new Error(`Rango demasiado grande: ${n}`);
  const limite = DOS_A_LA_32 - (DOS_A_LA_32 % n);
  let estado = rng;
  for (;;) {
    const r = siguienteUint32(estado);
    estado = r.rng;
    if (r.valor < limite) return { valor: min + (r.valor % n), rng: estado };
  }
}
