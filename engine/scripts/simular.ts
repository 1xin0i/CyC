// Cada personaje, solo, contra cada enemigo, comparando el combate SIN y CON
// la regla armorHalfCap. Resultados separados en enemigos comunes y bosses.
//
// Uso (desde la raíz o desde engine/):
//   npm run simular -- [--peleas 10000] [--semilla 1] [--hp 1,1.2,1.5] [--niveles 1,2]
//
//   --peleas   peleas por celda (personaje × enemigo × nivel × variante)
//   --semilla  semilla base
//   --hp       multiplicador de HP de enemigos: un valor para todos los niveles
//              ("1.2") o uno por nivel ("1,1.2,1.5" = niveles 1, 2 y 3)
//   --niveles  niveles a simular
//
// Semillas: cada pelea usa la suya (semillaBase + n), y la misma pelea usa la
// MISMA semilla en las dos variantes. Esto se llama "números aleatorios
// comunes": las dos variantes arrancan con los mismos dados, así la diferencia
// entre tablas se debe a la regla y no al azar.
// Supuestos del bucle de pelea: ver pelea.ts.

import { parseArgs } from 'node:util';
import {
  BALANCE_POR_DEFECTO,
  ENEMIGOS,
  PERSONAJES,
  crearRng,
  validarBalance,
  type Balance,
  type IdEnemigo,
  type IdPersonaje,
  type NivelMazmorra,
} from '../src/index';
import { formatearTabla, imprimirLadoALado, imprimirTabla, simularPelea } from './pelea';

// ---------------------------------------------------------------------------
// Opciones de línea de comandos
// ---------------------------------------------------------------------------

const { values: args } = parseArgs({
  options: {
    peleas: { type: 'string', default: '10000' },
    semilla: { type: 'string', default: '1' },
    hp: { type: 'string', default: '1' },
    niveles: { type: 'string', default: '1,2' },
  },
});

function entero(nombre: string, texto: string, min: number): number {
  const n = Number(texto);
  if (!Number.isInteger(n) || n < min) throw new Error(`--${nombre} inválido: ${texto}`);
  return n;
}

function leerNiveles(texto: string): NivelMazmorra[] {
  return texto.split(',').map((t) => {
    const n = Number(t);
    if (n !== 1 && n !== 2 && n !== 3) throw new Error(`Nivel inválido: ${t}`);
    return n;
  });
}

function leerMultiplicadores(texto: string): Balance['multiplicadorHpEnemigos'] {
  const v = texto.split(',').map(Number);
  if (v.length === 1) return { 1: v[0]!, 2: v[0]!, 3: v[0]! };
  if (v.length === 3) return { 1: v[0]!, 2: v[1]!, 3: v[2]! };
  throw new Error(`--hp necesita 1 valor o 3 (uno por nivel), llegó: ${texto}`);
}

const PELEAS = entero('peleas', args.peleas, 1);
const SEMILLA_BASE = entero('semilla', args.semilla, 0);
const NIVELES = leerNiveles(args.niveles);
const MULTIPLICADORES = leerMultiplicadores(args.hp);

const VARIANTES = [
  { nombre: 'Sin regla', balance: { ...BALANCE_POR_DEFECTO, multiplicadorHpEnemigos: MULTIPLICADORES, armorHalfCap: false } },
  { nombre: 'Con armorHalfCap', balance: { ...BALANCE_POR_DEFECTO, multiplicadorHpEnemigos: MULTIPLICADORES, armorHalfCap: true } },
] as const satisfies readonly { nombre: string; balance: Balance }[];
for (const v of VARIANTES) validarBalance(v.balance);

const IDS_PERSONAJES = Object.keys(PERSONAJES) as IdPersonaje[];
const IDS_ENEMIGOS = Object.keys(ENEMIGOS) as IdEnemigo[];
const GRUPOS = [
  { nombre: 'comunes', ids: IDS_ENEMIGOS.filter((e) => ENEMIGOS[e].tipo === 'comun') },
  { nombre: 'bosses', ids: IDS_ENEMIGOS.filter((e) => ENEMIGOS[e].tipo === 'boss') },
] as const;

// ---------------------------------------------------------------------------
// Simulación
// ---------------------------------------------------------------------------

/** Clave de una celda de resultados. */
const clave = (v: number, n: NivelMazmorra, p: IdPersonaje, e: IdEnemigo) => `${v}|${n}|${p}|${e}`;
/** % de victorias (0 a 1) por celda. */
const tasas = new Map<string, number>();

const inicio = performance.now();
VARIANTES.forEach((variante, v) => {
  let semilla = SEMILLA_BASE; // se reinicia: misma secuencia de semillas en cada variante
  for (const nivel of NIVELES) {
    for (const personaje of IDS_PERSONAJES) {
      for (const enemigo of IDS_ENEMIGOS) {
        let ganadas = 0;
        for (let i = 0; i < PELEAS; i++) {
          const { pelea } = simularPelea([personaje], enemigo, nivel, crearRng(semilla++), variante.balance);
          if (pelea.victoria) ganadas++;
        }
        tasas.set(clave(v, nivel, personaje, enemigo), ganadas / PELEAS);
      }
    }
  }
});
const segundos = (performance.now() - inicio) / 1000;

// ---------------------------------------------------------------------------
// Salida
// ---------------------------------------------------------------------------

const tasa = (v: number, n: NivelMazmorra, p: IdPersonaje, e: IdEnemigo) =>
  tasas.get(clave(v, n, p, e)) ?? NaN;
const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const promedio = (v: number, n: NivelMazmorra, p: IdPersonaje, ids: readonly IdEnemigo[]) =>
  media(ids.map((e) => tasa(v, n, p, e)));
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
const delta = (x: number) => `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}`;
const corto = (e: IdEnemigo) => ENEMIGOS[e].nombre.replace('Común ', 'C').replace('Boss ', 'B');

const total = PELEAS * NIVELES.length * IDS_PERSONAJES.length * IDS_ENEMIGOS.length * VARIANTES.length;
console.log(
  `# % de victorias de cada personaje solo (sin objetos, vida completa)\n\n` +
    `${PELEAS.toLocaleString('es-AR')} peleas por celda, ${total.toLocaleString('es-AR')} en total, ` +
    `semilla base ${SEMILLA_BASE}, ${segundos.toFixed(1)} s.\n` +
    `Multiplicador de HP de enemigos: nivel 1 ×${MULTIPLICADORES[1]}, ` +
    `nivel 2 ×${MULTIPLICADORES[2]}, nivel 3 ×${MULTIPLICADORES[3]}.\n` +
    `armorHalfCap: el daño nunca baja de ⌊DMG/2⌋, mínimo 1.\n` +
    `Columnas: C1–C6 = Común 1–6, B1–B3 = Boss 1–3, Prom = promedio de la fila.`,
);

for (const nivel of NIVELES) {
  for (const grupo of GRUPOS) {
    imprimirLadoALado(
      `Nivel ${nivel}, contra ${grupo.nombre}`,
      VARIANTES.map((variante, v) => ({
        titulo: variante.nombre,
        lineas: formatearTabla(
          ['Personaje', ...grupo.ids.map(corto), 'Prom'],
          [
            ...IDS_PERSONAJES.map((p) => [
              PERSONAJES[p].nombre,
              ...grupo.ids.map((e) => pct(tasa(v, nivel, p, e))),
              pct(promedio(v, nivel, p, grupo.ids)),
            ]),
            [
              'Todos',
              ...grupo.ids.map((e) => pct(media(IDS_PERSONAJES.map((p) => tasa(v, nivel, p, e))))),
              pct(media(IDS_PERSONAJES.map((p) => promedio(v, nivel, p, grupo.ids)))),
            ],
          ],
        ),
      })),
    );
  }
}

for (const nivel of NIVELES) {
  const columnas = (p: IdPersonaje | null) =>
    GRUPOS.flatMap((g) => {
      const prom = (v: number) =>
        p ? promedio(v, nivel, p, g.ids) : media(IDS_PERSONAJES.map((q) => promedio(v, nivel, q, g.ids)));
      const sin = prom(0);
      const con = prom(1);
      return [pct(sin), pct(con), delta(con - sin)];
    });
  imprimirTabla(
    `Promedio de victorias por personaje, nivel ${nivel} (Δ en puntos)`,
    ['Personaje', 'Comunes sin', 'Comunes con', 'Δ', 'Bosses sin', 'Bosses con', 'Δ'],
    [
      ...IDS_PERSONAJES.map((p) => [PERSONAJES[p].nombre, ...columnas(p)]),
      ['Todos', ...columnas(null)],
    ],
  );
}
