import { enteroEntre, type EstadoRng, type Resultado } from './rng';

export function tirarD6(rng: EstadoRng): Resultado<number> {
  return enteroEntre(rng, 1, 6);
}

/**
 * Elige un elemento al azar con probabilidad proporcional a su peso.
 * Con pesos 2 y 5, el segundo sale 5 de cada 7 veces.
 *
 * Todo en enteros: tira un número entre 1 y la suma de pesos y recorre la
 * suma acumulada. Sin decimales, no hay errores de redondeo.
 */
export function elegirPonderado<T>(
  rng: EstadoRng,
  items: readonly T[],
  peso: (item: T) => number,
): Resultado<T> {
  if (items.length === 0) throw new Error('No hay nada para elegir');
  const pesos = items.map(peso);
  for (const p of pesos) {
    if (!Number.isInteger(p) || p < 0) {
      throw new Error(`Los pesos tienen que ser enteros >= 0, llegó ${p}`);
    }
  }
  const total = pesos.reduce((a, b) => a + b, 0);
  if (total === 0) throw new Error('Todos los pesos son 0');

  const tirada = enteroEntre(rng, 1, total);
  let acumulado = 0;
  for (const [i, item] of items.entries()) {
    acumulado += pesos[i] ?? 0;
    if (tirada.valor <= acumulado) return { valor: item, rng: tirada.rng };
  }
  // Inalcanzable: la tirada nunca supera el total.
  throw new Error('elegirPonderado: tirada fuera de rango');
}
