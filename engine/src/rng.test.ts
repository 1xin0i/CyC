import { describe, expect, it } from 'vitest';
import { elegirPonderado, tirarD6 } from './dados';
import { crearRng, enteroEntre, type EstadoRng } from './rng';

function secuencia(rng: EstadoRng, n: number): number[] {
  const out: number[] = [];
  let estado = rng;
  for (let i = 0; i < n; i++) {
    const r = tirarD6(estado);
    out.push(r.valor);
    estado = r.rng;
  }
  return out;
}

describe('rng', () => {
  it('misma semilla, misma secuencia', () => {
    expect(secuencia(crearRng(42), 50)).toEqual(secuencia(crearRng(42), 50));
  });

  it('semillas distintas, secuencias distintas', () => {
    expect(secuencia(crearRng(1), 50)).not.toEqual(secuencia(crearRng(2), 50));
  });

  it('es puro: llamar dos veces con el mismo estado da lo mismo', () => {
    const rng = crearRng(7);
    expect(enteroEntre(rng, 1, 100)).toEqual(enteroEntre(rng, 1, 100));
  });

  it('rechaza semillas no enteras y rangos inválidos', () => {
    expect(() => crearRng(1.5)).toThrow();
    expect(() => enteroEntre(crearRng(1), 5, 4)).toThrow();
  });

  it('enteroEntre respeta los límites', () => {
    let rng = crearRng(123);
    for (let i = 0; i < 10_000; i++) {
      const r = enteroEntre(rng, -3, 3);
      expect(r.valor).toBeGreaterThanOrEqual(-3);
      expect(r.valor).toBeLessThanOrEqual(3);
      rng = r.rng;
    }
  });
});

describe('tirarD6', () => {
  it('cada cara sale ~1/6 de las veces', () => {
    const n = 60_000;
    const conteo = [0, 0, 0, 0, 0, 0];
    for (const cara of secuencia(crearRng(2024), n)) conteo[cara - 1]!++;
    for (const c of conteo) expect(c / n).toBeCloseTo(1 / 6, 2);
  });
});

describe('elegirPonderado', () => {
  it('Bardo (ATK 2) vs Bárbaro (ATK 5): el Bárbaro sale ~5/7 de las veces', () => {
    const items = [
      { nombre: 'Bardo', atk: 2 },
      { nombre: 'Bárbaro', atk: 5 },
    ];
    const n = 70_000;
    let barbaro = 0;
    let rng = crearRng(99);
    for (let i = 0; i < n; i++) {
      const r = elegirPonderado(rng, items, (x) => x.atk);
      if (r.valor.nombre === 'Bárbaro') barbaro++;
      rng = r.rng;
    }
    expect(barbaro / n).toBeCloseTo(5 / 7, 2);
  });

  it('peso 0 nunca sale', () => {
    let rng = crearRng(5);
    for (let i = 0; i < 1000; i++) {
      const r = elegirPonderado(rng, ['nunca', 'siempre'], (x) => (x === 'nunca' ? 0 : 3));
      expect(r.valor).toBe('siempre');
      rng = r.rng;
    }
  });

  it('falla con lista vacía, pesos negativos o todos 0', () => {
    const rng = crearRng(1);
    expect(() => elegirPonderado(rng, [], () => 1)).toThrow();
    expect(() => elegirPonderado(rng, ['a'], () => -1)).toThrow();
    expect(() => elegirPonderado(rng, ['a', 'b'], () => 0)).toThrow();
  });
});
