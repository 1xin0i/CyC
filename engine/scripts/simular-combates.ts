// Simulador de peleas: grupos de 1 a 3 jugadores contra 1 enemigo, al azar.
// Uso:  npm run sim -w @cyc/engine -- [cantidad] [semilla]
// Supuestos del bucle de pelea: ver pelea.ts.

import {
  ENEMIGOS,
  PERSONAJES,
  crearRng,
  enteroEntre,
  type EstadoRng,
  type IdEnemigo,
  type IdPersonaje,
  type NivelMazmorra,
} from '../src/index';
import { imprimirTabla as tabla, simularPelea, type Pelea } from './pelea';

const IDS_PERSONAJES = Object.keys(PERSONAJES) as IdPersonaje[];
const IDS_ENEMIGOS = Object.keys(ENEMIGOS) as IdEnemigo[];

/** Elige `n` elementos distintos (Fisher-Yates parcial con el RNG del motor). */
function elegirDistintos<T>(rng: EstadoRng, items: readonly T[], n: number) {
  const copia = [...items];
  let estado = rng;
  for (let i = 0; i < n; i++) {
    const r = enteroEntre(estado, i, copia.length - 1);
    estado = r.rng;
    [copia[i], copia[r.valor]] = [copia[r.valor]!, copia[i]!];
  }
  return { valor: copia.slice(0, n), rng: estado };
}

function peleaAleatoria(rng: EstadoRng): { pelea: Pelea; rng: EstadoRng } {
  const tam = enteroEntre(rng, 1, 3);
  const grupo = elegirDistintos(tam.rng, IDS_PERSONAJES, tam.valor);
  const enemigo = enteroEntre(grupo.rng, 0, IDS_ENEMIGOS.length - 1);
  const nivel = enteroEntre(enemigo.rng, 1, 3);
  return simularPelea(
    grupo.valor,
    IDS_ENEMIGOS[enemigo.valor]!,
    nivel.valor as NivelMazmorra,
    nivel.rng,
  );
}

// ---------------------------------------------------------------------------
// Resumen
// ---------------------------------------------------------------------------

interface Acumulado {
  n: number;
  victorias: number;
  rondas: number;
  muertos: number;
  vidaPerdida: number;
}

function acumular(peleas: readonly Pelea[]): Acumulado {
  return peleas.reduce(
    (a, p) => ({
      n: a.n + 1,
      victorias: a.victorias + (p.victoria ? 1 : 0),
      rondas: a.rondas + p.rondas,
      muertos: a.muertos + p.muertos,
      vidaPerdida: a.vidaPerdida + p.vidaPerdida,
    }),
    { n: 0, victorias: 0, rondas: 0, muertos: 0, vidaPerdida: 0 },
  );
}

const pct = (x: number, total: number) => (total === 0 ? '—' : `${((100 * x) / total).toFixed(1)}%`);
const prom = (x: number, total: number) => (total === 0 ? '—' : (x / total).toFixed(1));

function filaResumen(etiqueta: string, a: Acumulado): string[] {
  return [
    etiqueta,
    String(a.n),
    pct(a.victorias, a.n),
    pct(a.n - a.victorias, a.n),
    prom(a.rondas, a.n),
    prom(a.muertos, a.n),
    prom(a.vidaPerdida, a.n),
  ];
}
const ENC_RESUMEN = ['', 'Peleas', 'Victorias', 'Derrotas', 'Rondas', 'Muertos/pelea', 'Vida perdida'];

function main(): void {
  const cantidad = Number(process.argv[2] ?? 10_000);
  const semilla = Number(process.argv[3] ?? 2024);
  let rng = crearRng(semilla);
  const peleas: Pelea[] = [];
  for (let i = 0; i < cantidad; i++) {
    const r = peleaAleatoria(rng);
    peleas.push(r.pelea);
    rng = r.rng;
  }

  console.log(`# ${cantidad} peleas aleatorias (semilla ${semilla})`);

  const tamanios = [1, 2, 3] as const;
  const niveles = [1, 2, 3] as const;

  tabla('General y por tamaño de grupo', ENC_RESUMEN, [
    filaResumen('Total', acumular(peleas)),
    ...tamanios.map((t) =>
      filaResumen(`${t} jugador${t > 1 ? 'es' : ''}`, acumular(peleas.filter((p) => p.personajes.length === t))),
    ),
  ]);

  tabla(
    '% de victorias por nivel y tamaño de grupo',
    ['Nivel', '1 jugador', '2 jugadores', '3 jugadores'],
    niveles.map((n) => [
      `Nivel ${n}`,
      ...tamanios.map((t) => {
        const a = acumular(peleas.filter((p) => p.nivel === n && p.personajes.length === t));
        return pct(a.victorias, a.n);
      }),
    ]),
  );

  for (const n of niveles) {
    tabla(
      `% de victorias por enemigo, nivel ${n}`,
      ['Enemigo', '1 jugador', '2 jugadores', '3 jugadores'],
      IDS_ENEMIGOS.map((e) => [
        ENEMIGOS[e].nombre,
        ...tamanios.map((t) => {
          const a = acumular(
            peleas.filter((p) => p.enemigo === e && p.nivel === n && p.personajes.length === t),
          );
          return `${pct(a.victorias, a.n)} (${a.n})`;
        }),
      ]),
    );
  }

  tabla(
    'Por personaje (peleas en las que participó)',
    ['Personaje', 'Peleas', 'Victorias', 'Solo: victorias', 'Solo: nivel 1'],
    IDS_PERSONAJES.map((id) => {
      const con = acumular(peleas.filter((p) => p.personajes.includes(id)));
      const solo = acumular(peleas.filter((p) => p.personajes.length === 1 && p.personajes[0] === id));
      const solo1 = acumular(
        peleas.filter((p) => p.personajes.length === 1 && p.personajes[0] === id && p.nivel === 1),
      );
      return [
        PERSONAJES[id].nombre,
        String(con.n),
        pct(con.victorias, con.n),
        pct(solo.victorias, solo.n),
        pct(solo1.victorias, solo1.n),
      ];
    }),
  );

  // Chequeo de los números del manual: "ATK 3 solo contra Común 1 nivel 1 lo
  // mata en 4 o 5 turnos y pierde unos 13 HP; contra nivel 2 muere antes".
  const casos: [string, NivelMazmorra][] = [['nivel 1', 1], ['nivel 2', 2]];
  tabla(
    'Chequeo del manual: Alquimista (ATK 3) solo vs. Común 1 (2.000 peleas c/u)',
    ['Caso', 'Victorias', 'Rondas (prom.)', 'Vida perdida si gana'],
    casos.map(([nombre, nivel]) => {
      let r2 = crearRng(semilla + nivel);
      const ps: Pelea[] = [];
      for (let i = 0; i < 2000; i++) {
        const r = simularPelea(['alquimista'], 'comun1', nivel, r2);
        ps.push(r.pelea);
        r2 = r.rng;
      }
      const a = acumular(ps);
      const ganadas = acumular(ps.filter((p) => p.victoria));
      return [nombre, pct(a.victorias, a.n), prom(a.rondas, a.n), prom(ganadas.vidaPerdida, ganadas.n)];
    }),
  );
}

main();
